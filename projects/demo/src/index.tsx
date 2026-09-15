import { authHandler, verifyAuth } from '@hono/auth-js'
import { DrizzleAdapter } from '@auth/drizzle-adapter'
import { drizzle } from 'drizzle-orm/d1'
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { hono } from 'ai-ax/src/hono'
import { Server } from 'ai-ax/src/server'
import { PROMPT } from './prompt'
import { ai } from './action'
type Env = { my_d1_aiax: D1Database }
const app = new Hono<{ Bindings: Env }>()
        .use(logger())
        .use('*', hono(ai, { system: PROMPT, adapter: (e: Env) => DrizzleAdapter(drizzle(e.my_d1_aiax)) }))
        .get('/api/res', (c) => c.text('ok'))
        .use('/api/auth/*', authHandler())
        .use('/api/v1/*', verifyAuth())
        .get('/api/v1/me', (c) => {
                const token = c.get('authUser')?.token
                if (!token?.sub) return c.json(null, 401)
                return c.json({ username: token.name || null, email: token.email, image: token.picture })
        })
export type AppType = typeof app
export default app
export class PartyServer extends Server {
        ai = ai
}
