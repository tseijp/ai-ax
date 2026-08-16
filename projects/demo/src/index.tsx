import { authHandler, verifyAuth } from '@hono/auth-js'
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { validator } from 'hono/validator'
import { createAiax, ownSelf } from 'aiax'
import { PROMPT } from './prompt'
import './actions'
type Env = { my_d1_demo: D1Database }
const ax = createAiax({
        name: 'demo',
        own: ownSelf(),
        database: (e: Env) => e.my_d1_demo,
        system: PROMPT,
})
const str = (v: string | string[] | undefined, d: string) => (typeof v === 'string' ? v : d)
const app = new Hono<{ Bindings: Env }>()
        .use(logger())
        .get('/api/res', (c) => c.text('ok'))
        .use('*', ax.auth())
        .use('/parties/*', ax.party())
        .use('/api/auth/*', authHandler())
        .use('/api/v1/*', verifyAuth())
        .all('/api/mcp', ax.mcp())
        .post(
                '/api/llm',
                validator('json', (v) => ({ path: str(v.path, ''), prompt: str(v.prompt, '') })),
                ax.llm(),
        )
        .get('/api/v1/me', (c) => {
                const token = c.get('authUser')?.token
                if (!token?.sub) return c.json(null, 401)
                return c.json({ username: token.name || null, email: token.email, image: token.picture })
        })
export type AppType = typeof app
export default app
export * from './server'
