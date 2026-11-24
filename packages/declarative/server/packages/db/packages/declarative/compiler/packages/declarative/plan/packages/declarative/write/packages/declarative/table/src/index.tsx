import { and, eq, sql } from 'drizzle-orm'
import { ins } from '@ai-ax/share'
import { OP } from '@ai-ax/server-db-share'
import { BEGIN, COMMIT, FORGET, REFRESH, db, id, mark, run, style } from '@ai-ax/server-db-compiler-plan-share'
import type { Code } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-db-share'

const _on = (table: typeof style | typeof mark, { page, col }: Op) => and(eq(table.page, page), eq(table.col, col))

const _tag = (page: string) => `page:${page.toLowerCase()}`

export const table = {
        'page.add': ({ page }: Op): Code[] => [run(sql`create table ${id(page)} ("_id" integer primary key autoincrement)`), REFRESH],
        'page.del': ({ page }: Op): Code[] => [
                BEGIN,
                run(sql`drop table ${id(page)}`),
                run(db.delete(style).where(eq(style.page, page))),
                run(db.delete(mark).where(eq(mark.page, page))),
                COMMIT,
                ins(OP.drop, _tag(page)),
                REFRESH,
                FORGET,
        ],
        'page.name': ({ page, name }: Op): Code[] => [
                BEGIN,
                run(sql`alter table ${id(page)} rename to ${id(name)}`),
                run(db.update(style).set({ page: name }).where(eq(style.page, page))),
                run(db.update(mark).set({ page: name }).where(eq(mark.page, page))),
                COMMIT,
                ins(OP.drop, _tag(page)),
                REFRESH,
                FORGET,
        ],
        'col.add': ({ page, col }: Op): Code[] => [run(sql`alter table ${id(page)} add column ${id(col)} text`), REFRESH],
        'col.del': (op: Op): Code[] => [
                BEGIN,
                run(sql`alter table ${id(op.page)} drop column ${id(op.col)}`),
                run(db.delete(style).where(_on(style, op))),
                run(db.delete(mark).where(_on(mark, op))),
                COMMIT,
                REFRESH,
                FORGET,
        ],
        'col.name': (op: Op): Code[] => [
                BEGIN,
                run(sql`alter table ${id(op.page)} rename column ${id(op.col)} to ${id(op.name)}`),
                run(db.update(style).set({ col: op.name }).where(_on(style, op))),
                run(db.update(mark).set({ col: op.name }).where(_on(mark, op))),
                COMMIT,
                REFRESH,
                FORGET,
        ],
}
