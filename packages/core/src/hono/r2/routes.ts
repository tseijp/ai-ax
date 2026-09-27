import { Hono } from 'hono'
import { validator } from 'hono/validator'
import { createR2 } from './store'
const str = (v: any) => (typeof v === 'string' ? v : '')
type R2Bucket = any
export interface RouteInput {
        bucket: (env: any) => R2Bucket
        sub: (c: any) => Promise<string> | string
}
export const storage = ({ bucket, sub }: RouteInput) =>
        new Hono()
                .get(
                        '/',
                        validator('query', (v) => ({ prefix: str(v.prefix) })),
                        async (c) => {
                                const me = await sub(c)
                                if (!me) return c.json(null, 401)
                                return c.json(await createR2(bucket(c.env)).list(me, c.req.valid('query').prefix))
                        },
                )
                .get('/:path{.+}', async (c) => {
                        const me = await sub(c)
                        if (!me) return c.json(null, 401)
                        const obj = await createR2(bucket(c.env)).get(me, c.req.param('path'))
                        if (!obj) return c.text('Not Found', 404)
                        return c.body(obj.body, 200, { 'Content-Type': obj.httpMetadata?.contentType ?? 'application/octet-stream' })
                })
                .post(
                        '/:path{.+}',
                        validator('query', (v) => ({ kind: str(v.kind), site: str(v.site) })),
                        async (c) => {
                                const me = await sub(c)
                                if (!me) return c.json(null, 401)
                                const { kind, site } = c.req.valid('query')
                                return c.json(await createR2(bucket(c.env)).put(me, c.req.param('path'), await c.req.arrayBuffer(), { type: c.req.header('Content-Type'), kind, site }))
                        },
                )
                .put(
                        '/:path{.+}',
                        validator('query', (v) => ({ to: str(v.to) })),
                        async (c) => {
                                const me = await sub(c)
                                if (!me) return c.json(null, 401)
                                await createR2(bucket(c.env)).move(me, c.req.param('path'), c.req.valid('query').to)
                                return c.json({ ok: true })
                        },
                )
                .delete('/:path{.+}', async (c) => {
                        const me = await sub(c)
                        if (!me) return c.json(null, 401)
                        await createR2(bucket(c.env)).remove(me, c.req.param('path'))
                        return c.json({ ok: true })
                })
