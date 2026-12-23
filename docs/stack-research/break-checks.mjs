// Removes one safety check at a time from store-nothing.test.mjs. The tests must fail each time.
// Run: node break-checks.mjs
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const source = readFileSync(new URL('store-nothing.test.mjs', import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const checks = {
  'match the result to the customer': ['  if (answer.check !== sealed.check) return [400]\n', ''],
  "ask the provider, don't trust the webhook": ["const [status, reply] = await result(provider, String(sent.job), ref)", "const [status, reply] = [200, { reference: ref.reference, status: SHARED[sent.status] ?? 'clear' }]"],
  "check the provider's signature": ["  if (!same(req.headers['x-signature'] ?? '', mac(PROVIDER_KEY, time))) return [401]\n", ''],
  'refuse old webhooks': ['  if (Math.abs(Date.now() - Number(time)) > 5 * MINUTE) return [401]\n', ''],
  'wait until the app has the result': ['passed?.ok ? [200] : [503]', '[200]'],
  'refuse expired references': ['    if (value.expires < Date.now()) return null\n', ''],
  'let references outlive the retries': ['Date.now() + HOUR', 'Date.now() + MINUTE'],
  'refuse the wrong kind of reference': ['    if (value.kind !== kind) return null\n', ''],
  'use the same ID for repeats': ["'webhook-id': ref.check,", "'webhook-id': randomUUID(),"],
  'keep the ID number out of the reference': ["kind: 'callback', reference,", "kind: 'callback', id_number, reference,"],
  'keep the ID number out of the receipt': ["kind: 'receipt', reference,", "kind: 'receipt', id_number, reference,"],
  'check the ID number': ["    if (typeof id_number !== 'string' || !/^\\d{13}$/.test(id_number)) return [400, { error: 'invalid_id_number' }]\n", ''],
  'check the reference': ["    if (typeof reference !== 'string' || !reference || reference.length > 100) return [400, { error: 'invalid_reference' }]\n", ''],
  'limit the request size': ['body.length > 100_000 ? [413] : await', 'await'],
  'treat "not found" as pending': ["  if (got.status === 404) return [202, { status: 'pending' }] // some providers say this for a moment after a request\n", ''],
  'treat a provider error as no result': ['  if (!got.ok) return [503]\n', ''],
  'survive an unreachable provider': ['const unreachable = () => ({ ok: false, status: 0 })', 'const unreachable = error => { throw error }'],
  'refuse unknown provider answers': ["  if (!Object.hasOwn(SHARED, answer.status)) return [502, { error: 'unknown_provider_answer' }]\n", ''],
  'fix the callback address': ['const callback = `${CALLBACK}?r=', 'const callback = `${sent.callback ?? CALLBACK}?r='],
  'keep the secret key across restarts': ['const core = (provider, app) => serve(', 'const core = (provider, app) => (SEAL_KEY.set(randomBytes(32)), 0) || serve('],
}
const folder = mkdtempSync(join(tmpdir(), 'okavango-'))
const run = (name, text) => new Promise(done => {
  const file = join(folder, name.replace(/\W/g, '_') + '.test.mjs')
  writeFileSync(file, text)
  execFile(process.execPath, ['--test', file], { timeout: 60_000 }, error => done(!error))
})
try {
  if (!await run('unchanged', source)) throw new Error('the tests fail before any check is removed')
  const names = Object.keys(checks), missed = []
  const worker = async () => {
    for (let name; (name = names.shift());) {
      const [from, to] = checks[name]
      if (source.split(from).length !== 2) throw new Error('cannot find: ' + name)
      const passed = await run(name, source.replace(from, () => to))
      if (passed) missed.push(name)
      console.log(passed ? 'NOT NOTICED' : 'noticed', '-', name)
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()])
  console.log(`${Object.keys(checks).length - missed.length} of ${Object.keys(checks).length} noticed`)
  process.exitCode = missed.length ? 1 : 0
} finally { rmSync(folder, { recursive: true, force: true }) }
