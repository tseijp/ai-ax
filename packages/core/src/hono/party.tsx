import { env } from 'hono/adapter'
import { createMiddleware } from 'hono/factory'
import { routePartykitRequest } from 'partyserver'
import { userSub } from './auth'
import { BINDING } from '../utils/const'
import type { Config } from 'ai-ax'
export const party = (config: Config) => {
        return createMiddleware(async (c) => {
                const sub = await userSub(c, config)
                if (!sub) return c.text('Unauthorized', 401)
                const url = new URL(c.req.url)
                const segs = url.pathname.split('/')
                if (segs[2] !== (config.binding ?? BINDING)) return c.text('Not Found', 404)
                segs[3] = encodeURIComponent(sub)
                url.pathname = segs.join('/')
                const res = await routePartykitRequest(new Request(url, c.req.raw), env(c))
                return res ?? c.text('Not Found', 404)
        })
}
