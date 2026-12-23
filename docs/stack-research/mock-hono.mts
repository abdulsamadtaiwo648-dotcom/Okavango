// A tiny service that checks input and writes its own API contract. Fake data only.
import { serve } from '@hono/node-server'
import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi'
const Ask = z.object({ country: z.enum(['ZA']), id_type: z.enum(['NATIONAL_ID']), id_number: z.string().regex(/^[0-9]{13}$/), reference: z.string().min(1).max(100) }).openapi('VerificationRequest')
const Reply = z.object({ status: z.enum(['pending']) }).openapi('Accepted')
const app = new OpenAPIHono()
app.openapi(createRoute({ method: 'post', path: '/verify', request: { body: { required: true, content: { 'application/json': { schema: Ask } } } }, responses: { 202: { description: 'Accepted', content: { 'application/json': { schema: Reply } } } } }), c => { c.req.valid('json'); return c.json({ status: 'pending' as const }, 202) })
app.openAPIRegistry.registerWebhook({ method: 'post', path: 'result', request: { body: { content: { 'application/json': { schema: Reply } } } }, responses: { 200: { description: 'OK' } } })
app.doc31('/openapi.json', { openapi: '3.1.0', info: { title: 'mock', version: '1' } })
serve({ fetch: app.fetch, port: 8791, hostname: '127.0.0.1' })
