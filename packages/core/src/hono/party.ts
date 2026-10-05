import { env } from 'hono/adapter'
import { createMiddleware } from 'hono/factory'
import { routePartykitRequest } from 'partyserver'
import { userSub } from './auth'
export const party = () => {
        return createMiddleware(async (c) => {
                const sub = await userSub(c)
                if (!sub) return c.text('Unauthorized', 401)
                const url = new URL(c.req.url)
                const segs = url.pathname.split('/')
                segs[3] = encodeURIComponent(sub)
                url.pathname = segs.join('/')
                const res = await routePartykitRequest(new Request(url, c.req.raw), env(c))
                return res ?? c.text('Not Found', 404)
        })
}
