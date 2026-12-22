// Sandbox only, Smile ID's published test identity only. Never prints the key or a token.
// The app misses every webhook (the callback address cannot exist), then uses its sealed receipt to ask again.
import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from 'node:crypto'
const { SMILE_PARTNER_ID: id, SMILE_SANDBOX_KEY: key } = process.env
const api = 'https://testapi.smileidentity.com', secret = randomBytes(32)
const go = (path, o = {}) => fetch(api + path, { signal: AbortSignal.timeout(20000), ...o })
const token = async () => (await (await go('/v3/token', { method: 'POST', headers: { 'smileid-partner-id': id, 'smileid-api-key': key } })).json()).token
function seal(value) { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', secret, iv), b = Buffer.concat([c.update(JSON.stringify(value)), c.final()]); return Buffer.concat([iv, c.getAuthTag(), b]).toString('base64url') }
function open(text) { const b = Buffer.from(text, 'base64url'), d = createDecipheriv('aes-256-gcm', secret, b.subarray(0, 12), { authTagLength: 16 }); d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()])) }

async function verify(reference) {
  const check = randomUUID(), form = new FormData()
  for (const [k, v] of Object.entries({ country: 'ZA', id_type: 'NATIONAL_ID', id_number: '0000000000000', user_id: check, callback_url: 'https://okavango-test.invalid/callback',
    user_details: JSON.stringify({ given_names: 'Amina Fatou', last_name: 'Clearwater', email: 'amina.clearwater@example.com' }),
    consent: JSON.stringify({ granted: true, granted_at: new Date().toISOString(), notice_language: 'EN', notice_privacy_policy_url: 'https://example.com/privacy' }) })) form.set(k, v)
  const sent = await go('/v3/enhanced_kyc', { method: 'POST', headers: { 'SmileID-Partner-ID': id, 'SmileID-Token': await token() }, body: form })
  const { job_id: job } = await sent.json()
  return { status: sent.status, receipt: seal({ reference, check, job }) }
}
async function ask(receipt) { // knows nothing but the receipt and the secret key
  const { reference, check, job } = open(receipt)
  const got = await go(`/v3/status/${job}`, { headers: { 'SmileID-Partner-ID': id, 'SmileID-Token': await token() } })
  const answer = await got.json()
  return { http: got.status, reference, status: answer.status, sameCheck: answer.user_id === check, idNumberInAnswer: JSON.stringify(answer).includes('0000000000000') }
}
const { status, receipt } = await verify('customer-1')
console.log('submit:', status)
// Just after a request, Smile ID can answer 404 "not_found" for a moment, so keep asking.
let worked = false
for (let i = 0; i < 10 && !worked; i++) {
  await new Promise(r => setTimeout(r, 2500))
  const a = await ask(receipt)
  console.log('asked again with only the receipt:', JSON.stringify(a))
  if (a.http !== 200) continue
  if (!a.sameCheck || a.idNumberInAnswer) break
  worked = true
}
console.log(worked ? 'worked' : 'did not work')
process.exitCode = worked ? 0 : 1
