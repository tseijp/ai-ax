import { Hono } from 'hono'
import { createChatLog } from './queries'
import type { ChatTables } from './types'
type D1Database = any
export interface ChatRouteInput {
        db: (env: any) => D1Database
        sub: (c: any) => Promise<string> | string
        tables: ChatTables
}
export const chatLog = ({ db, sub, tables }: ChatRouteInput) => {
        const q = createChatLog(tables)
        return new Hono()
                .get('/chats', async (c) => {
                        const me = await sub(c)
                        if (!me) return c.json(null, 401)
                        return c.json(await q.listChats(db(c.env), me))
                })
                .get('/chats/:chatId', async (c) => {
                        const me = await sub(c)
                        if (!me) return c.json(null, 401)
                        const [talks, tools] = await q.getChatLog(db(c.env), me, c.req.param('chatId'))
                        return c.json({ talks, tools })
                })
                .post('/chats/:chatId', async (c) => {
                        const me = await sub(c)
                        if (!me) return c.json(null, 401)
                        await q.saveTalk(db(c.env), me, c.req.param('chatId'), await c.req.json())
                        return c.json({ ok: true })
                })
                .get('/habits', async (c) => {
                        const me = await sub(c)
                        if (!me) return c.json(null, 401)
                        return c.json(await q.listHabits(db(c.env), me))
                })
                .post('/habits', async (c) => {
                        const me = await sub(c)
                        if (!me) return c.json(null, 401)
                        await q.bumpHabit(db(c.env), me, await c.req.json())
                        return c.json({ ok: true })
                })
}
