// Can the core pass results on without storing anything? Fake provider, fake app, fake data.
// Run: node --test store-nothing.test.mjs
// Limits: one process, no TLS, and the key lives in memory. This is a test of the idea, not code to deploy.
import assert from 'node:assert/strict'
import { createCipheriv, createDecipheriv, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { mock, test } from 'node:test'

const FAKE_ID = '0000000000000'
const PROVIDER_KEY = 'fake_provider_key', APP_KEY = 'fake_app_key', SEAL_KEY = randomBytes(32)
const CALLBACK = 'http://core/callback' // a setting. Never take it from a request: webhooks can hold ID numbers
const MINUTE = 60_000, HOUR = 60 * MINUTE, DAY = 24 * HOUR
const SHARED = { verified: 'clear', not_verified: 'block' } // the provider's words, in Okavango's words
const mac = (key, text) => createHmac('sha256', key).update(text).digest('base64')
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))
const parse = text => { try { return JSON.parse(text) ?? {} } catch { return {} } }

function seal(value) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', SEAL_KEY, iv)
  const body = Buffer.concat([c.update(JSON.stringify(value)), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url')
}
function open(text, kind) { // returns null for anything forged, damaged, expired or of the wrong kind
  try {
    const raw = Buffer.from(text, 'base64url'), d = createDecipheriv('aes-256-gcm', SEAL_KEY, raw.subarray(0, 12), { authTagLength: 16 })
    d.setAuthTag(raw.subarray(12, 28))
    const value = JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]))
    if (value.kind !== kind) return null
    if (value.expires < Date.now()) return null
    return value
  } catch { return null }
}

async function serve(handler) {
  const server = createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) if (body.length <= 100_000) body += chunk
    const [status, reply] = body.length > 100_000 ? [413] : await handler(req, body)
    res.writeHead(status).end(JSON.stringify(reply ?? {}))
  })
  await new Promise(done => server.listen(0, '127.0.0.1', done))
  return { url: `http://127.0.0.1:${server.address().port}`, stop: () => new Promise(done => { server.closeAllConnections(); server.close(done) }) }
}
const unreachable = () => ({ ok: false, status: 0 })
const post = (url, body, headers = {}) => fetch(url, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers })

// Asks the provider for a result and turns it into the shared shape.
async function result(provider, job, sealed) {
  const got = await fetch(`${provider}/jobs/${encodeURIComponent(job)}`).catch(unreachable)
  if (got.status === 404) return [202, { status: 'pending' }] // some providers say this for a moment after a request
  if (!got.ok) return [503]
  const answer = await got.json()
  if (answer.check !== sealed.check) return [400]
  if (!Object.hasOwn(SHARED, answer.status)) return [502, { error: 'unknown_provider_answer' }]
  return [200, { reference: sealed.reference, status: SHARED[answer.status] }]
}

// The core. It keeps no variable between two requests, only settings.
const core = (provider, app) => serve(async (req, body) => {
  const url = new URL(req.url, 'http://core'), sent = parse(body)
  if (url.pathname === '/verify') {
    const { id_number, reference } = sent
    if (typeof id_number !== 'string' || !/^\d{13}$/.test(id_number)) return [400, { error: 'invalid_id_number' }]
    if (typeof reference !== 'string' || !reference || reference.length > 100) return [400, { error: 'invalid_reference' }]
    const check = randomUUID() // ties the provider's job to this sealed reference
    const callback = `${CALLBACK}?r=${seal({ kind: 'callback', reference, check, expires: Date.now() + HOUR })}` // longer than the provider keeps trying
    const accepted = await post(`${provider}/jobs`, { id_number, check, callback }).catch(unreachable) // never retried: it could create a second job
    if (!accepted.ok) return [502, { error: 'provider_unavailable' }]
    const { job } = await accepted.json()
    return [202, { status: 'pending', receipt: seal({ kind: 'receipt', reference, check, job, expires: Date.now() + 7 * DAY }) }]
  }
  if (url.pathname === '/result') { // the app missed a result: it shows its receipt and asks again
    const receipt = open(sent.receipt, 'receipt')
    return receipt ? result(provider, receipt.job, receipt) : [400]
  }
  const time = req.headers['x-timestamp'] ?? ''
  if (!same(req.headers['x-signature'] ?? '', mac(PROVIDER_KEY, time))) return [401]
  if (Math.abs(Date.now() - Number(time)) > 5 * MINUTE) return [401]
  const ref = open(url.searchParams.get('r'), 'callback')
  if (!ref) return [400]
  // like Smile ID, the signature doesn't cover the body, so ask the provider for the result
  const [status, reply] = await result(provider, String(sent.job), ref)
  if (status === 202) return [503] // not ready: the provider will try again
  if (status !== 200) return [status]
  const event = JSON.stringify(reply)
  const passed = await post(app, event, { 'webhook-id': ref.check, 'x-signature': mac(APP_KEY, ref.check + '.' + event) }).catch(() => null)
  return passed?.ok ? [200] : [503] // not accepted: the provider will try again
})

async function world({ appFails = 0, providerDown = false } = {}) {
  const jobs = new Map(), seen = [], w = { jobs, seen, submissions: 0, reads: 200 }
  const provider = await serve(async (req, body) => {
    if (req.method === 'GET') {
      const job = jobs.get(req.url.split('/').pop())
      return w.reads === 200 && job ? [200, { check: job.check, status: job.status }] : [w.reads === 200 ? 404 : w.reads]
    }
    w.submissions++
    if (providerDown) return [500]
    const job = randomUUID()
    jobs.set(job, { ...JSON.parse(body), status: 'verified' })
    return [202, { job }]
  })
  const app = await serve(async (req, body) => {
    if (appFails-- > 0) return [500]
    if (!same(req.headers['x-signature'] ?? '', mac(APP_KEY, req.headers['webhook-id'] + '.' + body))) return [401]
    seen.push({ id: req.headers['webhook-id'], body })
    return [200]
  })
  let running = await core(provider.url, app.url)
  w.app = app.url
  w.stopProvider = () => provider.stop()
  w.send = (path, body) => post(running.url + path, body)
  w.verify = async (reference, id_number = FAKE_ID) => {
    const answer = await w.send('/verify', { id_number, reference }), { receipt } = await answer.json()
    return { status: answer.status, receipt, job: [...jobs.keys()].at(-1) }
  }
  w.ask = async receipt => { const a = await w.send('/result', { receipt }); return [a.status, await a.json()] }
  w.restart = async () => { await running.stop(); running = await core(provider.url, app.url) }
  w.deliver = async (job, { callback = jobs.get(job).callback, body = { job }, signature, time = String(Date.now()) } = {}) =>
    (await post(callback.replace('http://core', running.url), body, { 'x-timestamp': time, 'x-signature': signature ?? mac(PROVIDER_KEY, time) })).status
  w.stop = () => Promise.all([running.stop(), provider.stop(), app.stop()])
  return w
}
const check = (name, options, run) => test(name, async () => {
  mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const w = await world(options)
  try { await run(w, ms => mock.timers.tick(ms)) } finally { await w.stop(); mock.timers.reset() }
})
const sealedIn = (w, job) => new URL(w.jobs.get(job).callback).searchParams.get('r')

check('the result reaches the right customer, even if the core restarts in between', {}, async w => {
  const { status, job } = await w.verify('customer-1')
  assert.equal(status, 202)
  await w.restart()
  assert.equal(await w.deliver(job), 200)
  assert.deepEqual(JSON.parse(w.seen[0].body), { reference: 'customer-1', status: 'clear' })
})
check('an app that is down gets the result when the provider tries again 15 minutes later', { appFails: 2 }, async (w, wait) => {
  const { job } = await w.verify('customer-1')
  assert.equal(await w.deliver(job), 503)
  wait(10 * MINUTE)
  assert.equal(await w.deliver(job), 503)
  wait(5 * MINUTE)
  assert.equal(await w.deliver(job), 200)
  assert.equal(w.seen.length, 1)
})
check('a repeat carries the same ID, so the app can ignore it', {}, async w => {
  const { job } = await w.verify('customer-1')
  await w.deliver(job); await w.deliver(job)
  assert.equal(w.seen.length, 2)
  assert.equal(w.seen[0].id, w.seen[1].id)
})
check('the ID number is not in the sealed reference, the receipt or what the app gets', {}, async w => {
  const { job, receipt } = await w.verify('customer-1')
  await w.deliver(job)
  for (const text of [JSON.stringify(open(sealedIn(w, job), 'callback')), JSON.stringify(open(receipt, 'receipt')), w.seen[0].body]) assert.ok(text.length > 4 && !text.includes(FAKE_ID))
})
check('a changed webhook cannot change the result', {}, async w => {
  const { job } = await w.verify('customer-1')
  w.jobs.get(job).status = 'not_verified'
  await w.deliver(job, { body: { job, status: 'verified' } })
  assert.equal(JSON.parse(w.seen[0].body).status, 'block')
})
check("one customer's result cannot be sent to another", {}, async w => {
  const a = await w.verify('customer-1'), b = await w.verify('customer-2')
  assert.equal(await w.deliver(a.job, { callback: w.jobs.get(b.job).callback }), 400)
  assert.equal(w.seen.length, 0)
})
check('a forged signature or a damaged reference is refused', {}, async w => {
  const { job } = await w.verify('customer-1'), sealed = sealedIn(w, job)
  assert.equal(await w.deliver(job, { signature: 'wrong' }), 401)
  const damaged = sealed.slice(0, 40) + (sealed[40] === 'A' ? 'B' : 'A') + sealed.slice(41)
  assert.equal(await w.deliver(job, { callback: `${CALLBACK}?r=${damaged}` }), 400)
  assert.equal(w.seen.length, 0)
})
check('an old webhook sent again is refused', {}, async (w, wait) => {
  const { job } = await w.verify('customer-1'), time = String(Date.now())
  wait(6 * MINUTE)
  assert.equal(await w.deliver(job, { time }), 401)
})
check('an expired reference or receipt is refused', {}, async (w, wait) => {
  const { job, receipt } = await w.verify('customer-1')
  wait(2 * HOUR)
  assert.equal(await w.deliver(job), 400)
  assert.equal((await w.ask(receipt))[0], 200)
  wait(8 * DAY)
  assert.equal((await w.ask(receipt))[0], 400)
})
check('an app that missed every delivery can still get the result with its receipt', {}, async (w, wait) => {
  const { receipt } = await w.verify('customer-1')
  wait(DAY)
  await w.restart()
  assert.deepEqual(await w.ask(receipt), [200, { reference: 'customer-1', status: 'clear' }])
})
check('"not found" just after a request means pending, and a provider error is not a result', {}, async w => {
  const { job, receipt } = await w.verify('customer-1')
  w.reads = 404
  assert.deepEqual(await w.ask(receipt), [202, { status: 'pending' }])
  assert.equal(await w.deliver(job), 503)
  w.reads = 500
  assert.equal((await w.ask(receipt))[0], 503)
  w.reads = 200
  assert.equal((await w.ask(receipt))[0], 200)
})
check('a receipt and a callback reference cannot be used in place of each other', {}, async w => {
  const { job, receipt } = await w.verify('customer-1')
  assert.equal((await w.ask(sealedIn(w, job)))[0], 400)
  assert.equal(await w.deliver(job, { callback: `${CALLBACK}?r=${receipt}` }), 400)
})
check("a receipt cannot return someone else's result if the provider mixes up its jobs", {}, async w => {
  const { job, receipt } = await w.verify('customer-1')
  w.jobs.get(job).check = 'another-check'
  assert.equal((await w.ask(receipt))[0], 400)
})
check('a provider answer we do not know never reaches the app', {}, async w => {
  const { job, receipt } = await w.verify('customer-1')
  w.jobs.get(job).status = 'something_new'
  assert.equal(await w.deliver(job), 502)
  assert.equal((await w.ask(receipt))[0], 502)
  assert.equal(w.seen.length, 0)
})
check('a caller cannot choose where the provider sends the result', {}, async w => {
  await w.send('/verify?self=http://stranger', { id_number: FAKE_ID, reference: 'customer-1', callback: 'http://stranger' })
  assert.ok([...w.jobs.values()][0].callback.startsWith(CALLBACK + '?'))
})
check('a failed submission is sent once, never repeated', { providerDown: true }, async w => {
  assert.equal((await w.verify('customer-1')).status, 502)
  assert.equal(w.submissions, 1)
})
check('a provider that cannot be reached is an error, not a crash or a result', {}, async w => {
  const { receipt } = await w.verify('customer-1')
  await w.stopProvider()
  assert.equal((await w.ask(receipt))[0], 503)
  assert.equal((await w.send('/verify', { id_number: FAKE_ID, reference: 'customer-2' })).status, 502)
})
check('broken, missing or huge requests are refused and never reach the provider', {}, async w => {
  for (const body of ['{', 'null', {}, { id_number: '123', reference: 'a' }, { id_number: 1234567890123, reference: 'a' }, { id_number: FAKE_ID }, { id_number: FAKE_ID, reference: 'a'.repeat(101) }]) assert.equal((await w.send('/verify', body)).status, 400)
  assert.equal((await w.send('/verify', 'a'.repeat(200_000))).status, 413)
  assert.equal((await w.ask('nonsense'))[0], 400)
  assert.equal(w.submissions, 0)
})
check('the app can refuse a result that the core did not sign', {}, async w => {
  assert.equal((await post(w.app, { reference: 'customer-1', status: 'clear' }, { 'webhook-id': 'x', 'x-signature': 'wrong' })).status, 401)
})
