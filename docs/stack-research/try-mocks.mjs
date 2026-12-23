// Sends one good and six bad requests to both mock services, then reads their contracts.
const good = { country: 'ZA', id_type: 'NATIONAL_ID', id_number: '0000000000000', reference: 'customer-1' }
for (const [name, base] of [['hono', 'http://127.0.0.1:8791'], ['fastapi', 'http://127.0.0.1:8792']]) {
  let up = false; for (let i = 0; i < 40 && !up; i++) { up = await fetch(base + '/openapi.json').then(r => r.ok, () => false); if (!up) await new Promise(r => setTimeout(r, 300)) }
  const send = async b => { const r = await fetch(base + '/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof b === 'string' ? b : JSON.stringify(b) }); return [r.status, (await r.text())] }
  const doc = await (await fetch(base + '/openapi.json')).json()
  const bad = await send({ ...good, id_number: '1234567890ABC' })
  console.log(name, '| good', (await send(good))[0], '| wrong format', bad[0], '| number not text', (await send({ ...good, id_number: 1234567890123 }))[0], '| Arabic digits', (await send({ ...good, id_number: '\u0660'.repeat(13) }))[0], '| broken JSON', (await send('{'))[0], '| missing', (await send({}))[0], '| wrong country', (await send({ ...good, country: 'XX' }))[0])
  console.log(name, '| contract', doc.openapi, '| route', !!doc.paths['/verify'], '| pattern', JSON.stringify(doc).includes('[0-9]{13}'), '| webhook', !!doc.webhooks?.result, '| error reply repeats the ID number:', bad[1].includes('1234567890ABC'))
}
