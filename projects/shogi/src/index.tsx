import { authHandler, verifyAuth } from '@hono/auth-js'
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { createAiax, ownSelf } from 'aiax/src/index'
import { PROMPT } from './prompt'
import './actions'
type Env = { my_d1_demo: D1Database }
const ax = createAiax({
        name: 'demo',
        own: ownSelf(),
        database: (e: Env) => e.my_d1_demo,
        system: PROMPT,
})
const app = new Hono<{ Bindings: Env }>()
        .use(logger())
        .get('/api/res', (c) => c.text('ok'))
        .use('*', ax.auth())
        .use('/parties/*', ax.party())
        .use('/api/auth/*', authHandler())
        .use('/api/v1/*', verifyAuth())
        .all('/api/mcp', ax.mcp())
        .post('/api/llm', ax.llm())
        .get('/api/v1/me', (c) => {
                const token = c.get('authUser')?.token
                if (!token?.sub) return c.json(null, 401)
                return c.json({ username: token.name || null, email: token.email, image: token.picture })
        })
export type AppType = typeof app
export default app
export * from './server'
