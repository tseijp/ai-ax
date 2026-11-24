import { and, eq, inArray, sql } from 'drizzle-orm'
import { ins } from '@ai-ax/share'
import { BUDGET, CHUNK, LIMIT, OP, ROWS, WIDTH } from '@ai-ax/server-db-share'
import { BEGIN, COMMIT, FORGET, REFRESH, create, db, id, mark, meta, query, run, style } from '@ai-ax/server-db-compiler-plan-share'
import type { Code } from '@ai-ax/share'
import type { Op, Stat } from '@ai-ax/server-db-share'

const _TABLES = sql`select "name" from "sqlite_master" where "type" = 'table'`

const _PAGES = sql`select "name" from "sqlite_master" where "type" = 'table' and substr("name", 1, 1) <> '_' and "name" not like 'sqlite_%' order by "rowid"`

const _META = sql`select "key", "value" from "_meta" order by "key"`

export const sync = {
        open: (): Code[] => [
                ins(OP.pull),
                ins(OP.open),
                run(sql`pragma journal_mode = memory`),
                run(sql`pragma temp_store = memory`),
                run(sql`pragma max_page_count = ${sql.raw(String(LIMIT))}`),
                run(create(style)),
                run(create(mark)),
                run(create(meta)),
                ins(OP.drop, 'window'),
                ins(OP.view, ['pages', ...query(_PAGES), []]),
                ins(OP.view, ['meta', ...query(_META), []]),
                REFRESH,
                FORGET,
        ],
        save: ({ light }: Op, stat: Stat): Code[] => {
                const isSmall = stat.base <= CHUNK
                const isHeavy = stat.patch + stat.dirty >= CHUNK
                if (stat.dirty === 0) return []
                if (isSmall) return [ins(OP.merge)]
                if (!isHeavy) return [ins(OP.push)]
                if (light) return [ins(OP.fail, 'store full')]
                return [ins(OP.merge)]
        },
        window: ({ id: who, page, top, size }: Op): Code[] => {
                const tags = ['window', `id:${who}`, `page:${page.toLowerCase()}`]
                const ids = sql`(select "_id" from ${id(page)} where "_id" >= ${top} order by "_id" limit ${size})`
                const cols = sql`select i."name", coalesce(s."value", ${WIDTH}), coalesce(k."value", 'text') from pragma_table_info(${page}) i left join "_style" s on s."page" = ${page} and s."row" = 0 and s."col" = i."name" and s."name" = 'width' left join "_style" k on k."page" = ${page} and k."row" = 0 and k."col" = i."name" and k."name" = 'kind' where i."cid" > 0 order by i."cid"`
                const rows = sql`select * from ${id(page)} where "_id" >= ${top} order by "_id" limit ${size}`
                const styles = db.select({ row: style.row, col: style.col, name: style.name, value: style.value }).from(style).where(and(eq(style.page, page), inArray(style.row, ids)))
                const marks = db.select({ row: mark.row, col: mark.col, start: mark.start, stop: mark.stop, name: mark.name, value: mark.value }).from(mark).where(and(eq(mark.page, page), inArray(mark.row, ids)))
                const last = sql`select max("_id") from ${id(page)}`
                const views: [string, any][] = [['rows', rows], ['cols', cols], ['styles', styles], ['marks', marks], ['last', last]]
                return views.map(([name, built]) => ins(OP.view, [`${who}/${name}`, ...query(built), tags]))
        },
        sql: ({ text }: Op): Code[] => [ins(OP.read, text, ROWS, BUDGET)],
        exec: ({ text }: Op): Code[] => [
                BEGIN,
                ins(OP.read, text, ROWS, BUDGET, 0, 1),
                run(sql`delete from "_style" where "page" not in (${_TABLES})`),
                run(sql`delete from "_mark" where "page" not in (${_TABLES})`),
                COMMIT,
                REFRESH,
                FORGET,
        ],
        leave: ({ id: who }: Op): Code[] => [ins(OP.drop, `id:${who}`)],
        undo: ({ id: who }: Op): Code[] => [ins(OP.undo, who)],
        redo: ({ id: who }: Op): Code[] => [ins(OP.redo, who)],
}
