import { drizzle } from 'drizzle-orm/d1'
import { and, desc, eq, sql } from 'drizzle-orm'
import type { ChatTables } from './types'
type D1Database = any
export const createChatLog = (t: ChatTables) => ({
        listChats: (DB: D1Database, userId: string) => drizzle(DB).select().from(t.chats).where(eq(t.chats.userId, userId)).orderBy(desc(t.chats.updatedAt)).limit(30),
        getChatLog: (DB: D1Database, userId: string, chatId: string) => {
                const db = drizzle(DB)
                return db.batch([
                        db
                                .select()
                                .from(t.talks)
                                .where(and(eq(t.talks.userId, userId), eq(t.talks.chatId, chatId)))
                                .orderBy(t.talks.seq),
                        db
                                .select()
                                .from(t.tools)
                                .where(and(eq(t.tools.userId, userId), eq(t.tools.chatId, chatId)))
                                .orderBy(t.tools.seq),
                ])
        },
        saveTalk: (DB: D1Database, userId: string, chatId: string, body: any) => {
                const db = drizzle(DB)
                const rows = (body.tools ?? []).map((x: any) => ({ userId, chatId, seq: x.seq, name: x.name }))
                return db.batch([
                        db
                                .insert(t.chats)
                                .values({ userId, chatId, title: body.title })
                                .onConflictDoUpdate({ target: [t.chats.userId, t.chats.chatId], set: { updatedAt: new Date() } }),
                        db.insert(t.talks).values({ userId, chatId, seq: body.seq, prompt: body.prompt, reply: body.reply, model: body.model }).onConflictDoNothing(),
                        ...(rows.length ? [db.insert(t.tools).values(rows).onConflictDoNothing()] : []),
                ] as any)
        },
        listHabits: (DB: D1Database, userId: string) => drizzle(DB).select().from(t.habits).where(eq(t.habits.userId, userId)),
        bumpHabit: (DB: D1Database, userId: string, body: any) =>
                drizzle(DB)
                        .insert(t.habits)
                        .values({ userId, name: body.name, part: body.part, after: body.after })
                        .onConflictDoUpdate({ target: [t.habits.userId, t.habits.name, t.habits.part, t.habits.after], set: { count: sql`${t.habits.count} + 1`, updatedAt: new Date() } }),
})
