import { env } from 'hono/adapter'
import { createMiddleware } from 'hono/factory'
import { routePartykitRequest } from 'partyserver'
import { userSub } from './auth'
import { ALIAS, PATH_HEADER, SUB_HEADER } from '../const'
import type { Config } from '../types'
const forward = async (c: any, room: string, sub: string, path: string) => {
        const headers = new Headers(c.req.raw.headers)
        headers.set(SUB_HEADER, sub)
        headers.set(PATH_HEADER, encodeURIComponent(path))
        const url = new URL(c.req.url)
        const segs = url.pathname.split('/')
        segs[3] = encodeURIComponent(room)
        url.pathname = segs.join('/')
        const req = new Request(url, new Request(c.req.raw, { headers }))
        const res = await routePartykitRequest(req, env(c))
        return res ?? c.text('Not Found', 404)
}
export const party = (config: Config) => {
        return createMiddleware(async (c) => {
                const room = decodeURIComponent(c.req.path.split('/')[3] ?? '')
                const path = c.req.query('path') ?? ''
                const sub = await userSub(c)
                if (config.lobby && room === config.lobby) return forward(c, room, sub, path)
                if (!sub) return c.text('Unauthorized', 401)
                const granted = await (config.own ?? (() => ''))({ env: env(c), sub, path })
                if (!granted) return c.text('Forbidden', 403)
                if (room !== granted && room !== (config.alias ?? ALIAS)) return c.text('Forbidden', 403)
                return forward(c, granted, sub, path)
        })
}
