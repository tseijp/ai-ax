import { Hono } from 'hono'
import { getServerByName, routePartykitRequest } from 'partyserver'

const ROOM = 'demo'

const app = new Hono<{ Bindings: { DB: any; ASSETS: any } }>()
        .post('/api/op', async (c) => (await getServerByName(c.env.DB, ROOM)).fetch(new Request('https://internal/op', { method: 'POST', body: await c.req.text() })))
        .all('/parties/*', async (c) => (await routePartykitRequest(c.req.raw, c.env as any)) ?? c.text('Not Found', 404))
        .all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
export { DbServer } from './server'
