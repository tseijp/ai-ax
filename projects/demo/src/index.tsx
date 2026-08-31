import { authHandler, verifyAuth } from '@hono/auth-js'
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { createAiax, ownSelf } from 'ai-ax/src'
import { PROMPT } from './prompt'
import './actions'
import { AiaxServer } from 'ai-ax/src/server'
type Env = { my_d1_aiax: D1Database }
const ai = createAiax({
        name: 'demo',
        own: ownSelf(),
        database: (e: Env) => e.my_d1_aiax,
        system: PROMPT,
})
const app = new Hono<{ Bindings: Env }>()
        .use(logger())
        .get('/api/res', (c) => c.text('ok'))
        .use('*', ai.all())
        .use('/api/auth/*', authHandler())
        .use('/api/v1/*', verifyAuth())
        .get('/api/v1/me', (c) => {
                const token = c.get('authUser')?.token
                if (!token?.sub) return c.json(null, 401)
                return c.json({ username: token.name || null, email: token.email, image: token.picture })
        })
export type AppType = typeof app
export default app
export const PartyServer = AiaxServer
