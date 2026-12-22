// Sandbox only, Smile ID's published test identity only. Never prints the key, a token or a signed link.
import { createCipheriv, createDecipheriv, createHmac, randomBytes, randomUUID } from 'node:crypto'
const { SMILE_PARTNER_ID: id, SMILE_SANDBOX_KEY: key } = process.env
const api = 'https://testapi.smileidentity.com', box = 'https://webhook.site'
const go = (url, o = {}) => fetch(url, { signal: AbortSignal.timeout(20000), ...o })
const made = await go(box + '/token', { method: 'POST', headers: { Accept: 'application/json' } })
const inbox = (await made.json()).uuid
console.log('temporary address:', made.status, inbox ? 'created' : 'failed')
if (!inbox) process.exit(1)
try {
  const { token } = await (await go(api + '/v3/token', { method: 'POST', headers: { 'smileid-partner-id': id, 'smileid-api-key': key } })).json()
  const secret = randomBytes(32), iv = randomBytes(12), check = randomUUID()
  const c = createCipheriv('aes-256-gcm', secret, iv)
  const data = Buffer.concat([c.update(JSON.stringify({ reference: 'customer-1', check })), c.final()])
  const sealed = Buffer.concat([iv, c.getAuthTag(), data]).toString('base64url')
  const open = t => { const b = Buffer.from(t, 'base64url'), d = createDecipheriv('aes-256-gcm', secret, b.subarray(0, 12), { authTagLength: 16 }); d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()])) }
  const form = new FormData()
  for (const [k, v] of Object.entries({ country: 'ZA', id_type: 'NATIONAL_ID', id_number: '0000000000000', user_id: check,
    callback_url: `${box}/${inbox}?r=${sealed}`, partner_params: JSON.stringify({ okavango_ref: sealed }),
    user_details: JSON.stringify({ given_names: 'Amina Fatou', last_name: 'Clearwater', email: 'amina.clearwater@example.com' }),
    consent: JSON.stringify({ granted: true, granted_at: new Date().toISOString(), notice_language: 'EN', notice_privacy_policy_url: 'https://example.com/privacy' }) })) form.set(k, v)
  const sent = await go(api + '/v3/enhanced_kyc', { method: 'POST', headers: { 'SmileID-Partner-ID': id, 'SmileID-Token': token }, body: form })
  const job = await sent.json()
  console.log('submit:', sent.status, job.status ?? job.message, '| sealed length', sealed.length)
  let got
  for (let i = 0; i < 18 && sent.ok && !got; i++) {
    await new Promise(r => setTimeout(r, 2500))
    got = (await (await go(`${box}/token/${inbox}/requests?sorting=oldest`, { headers: { Accept: 'application/json' } })).json()).data?.[0]
  }
  if (!got) console.log('no webhook arrived in the time allowed')
  else {
    const b = JSON.parse(got.content), h = n => [got.headers[n]].flat()[0] ?? ''
    const attempt = t => { try { return JSON.stringify(open(t)) === JSON.stringify({ reference: 'customer-1', check }) } catch { return false } }
    console.log('webhook:', got.method, '| status', b.status, '| top-level fields', Object.keys(b).join(', '))
    console.log('partner_params fields:', Object.keys(b.partner_params ?? {}).join(', '))
    console.log('reference field opens correctly:', attempt(b.partner_params?.okavango_ref ?? ''))
    console.log('address reference opens correctly:', attempt(got.query?.r ?? ''))
    console.log('our check ID in user_id:', b.partner_params?.user_id === check, '| same job:', b.partner_params?.job_id === job.job_id)
    const mac = createHmac('sha256', key).update(h('response-timestamp') + id + 'sid_request').digest('base64')
    console.log('signature valid:', mac === h('response-signature'))
    console.log('ID number in the webhook:', got.content.includes('0000000000000'), '| personal fields present:', Object.entries(b.id_fields ?? {}).filter(([, v]) => v).length)
    console.log('key in anything received:', JSON.stringify(got).includes(key))
  }
} finally {
  const d = await go(`${box}/token/${inbox}`, { method: 'DELETE' })
  const after = await go(`${box}/token/${inbox}`, { headers: { Accept: 'application/json' } })
  console.log('temporary address deleted:', d.status, '| now returns', after.status)
}
