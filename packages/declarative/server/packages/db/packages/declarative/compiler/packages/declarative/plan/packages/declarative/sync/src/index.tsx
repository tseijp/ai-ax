import { sql } from 'drizzle-orm'
import { acc, ins, into, label, mute, reg } from '@ai-ax/share'
import { BUDGET, CHUNK, LIMIT, OP, ROWS, WIDTH } from '@ai-ax/server-db-share'
import { $, BEGIN, COMMIT, FORGET, REFRESH, V, create, id, jump, mark, meta, run, style, view, when } from '@ai-ax/server-db-compiler-plan-share'
import type { SQL } from 'drizzle-orm'
import type { Item } from '@ai-ax/share'

const _TABLES = sql`select "name" from "sqlite_master" where "type" = 'table'`

const _PAGES = sql`select "name" from "sqlite_master" where "type" = 'table' and substr("name", 1, 1) <> '_' and "name" not like 'sqlite_%' order by "rowid"`

const _META = sql`select "key", "value" from "_meta" order by "key"`

const _COLS = sql`select i."name", coalesce(w."value", ${WIDTH}), coalesce(k."value", 'text') from pragma_table_info(${$('page')}) i left join "_style" w on w."page" = ${$('page')} and w."row" = 0 and w."col" = i."name" and w."name" = 'width' left join "_style" k on k."page" = ${$('page')} and k."row" = 0 and k."col" = i."name" and k."name" = 'kind' left join "_style" o on o."page" = ${$('page')} and o."row" = 0 and o."col" = i."name" and o."name" = 'order' where i."cid" > 0 order by coalesce(cast(o."value" as real), i."cid"), i."cid"`

const _FILTER = sql`(${$('isAll')} or ${id('col')} is ${$('value')}) and (${$('find')} is null or exists (select 1 from (select ${$('find')} as "_v") q where 0${id('finds')}))`

const _KEY = sql`case when ${$('num')} then cast(${id('by')} as real) else ${id('by')} end`

const _PLAIN = sql`where "_id" >= ${$('top')} and ${_FILTER} order by "_id" limit ${$('size')}`

const _SORTED = sql`where ${_FILTER} order by case when ${$('desc')} then null else ${_KEY} end asc, case when ${$('desc')} then ${_KEY} end desc, "_id" limit ${$('size')} offset ${$('skip')}`

const _FIRST = sql`select i."name" from pragma_table_info(${$('page')}) i left join "_style" k on k."page" = ${$('page')} and k."row" = 0 and k."col" = i."name" and k."name" = 'kind' left join "_style" o on o."page" = ${$('page')} and o."row" = 0 and o."col" = i."name" and o."name" = 'order' where i."cid" > 0 and coalesce(k."value", 'text') <> 'hidden' order by coalesce(cast(o."value" as real), i."cid"), i."cid" limit ${$('first')}`

const _GIVEN = sql`select "value" from json_each(${$('cols')})`

const _TAGS = [['window'], ['id:', V.id], ['page:', V.page]]

const _NAMES = { page: V.page, col: V.col, by: V.by, picks: [reg('1.*.0'), ', #'], finds: [V.scan, ' or instr(lower(#), q."_v") > 0'] }

const _ids = (tail: SQL) => sql`(select "_id" from ${id('page')} ${tail})`

const _shown = (tail: SQL): Item[] => [
        view([V.id, '/rows'], sql`select "_id"${id('picks')} from ${id('page')} ${tail}`, _TAGS, _NAMES, [['_id'], reg('1.*.0')]),
        view([V.id, '/styles'], sql`select "row", "col", "name", "value" from "_style" where "page" = ${$('page')} and ("row" = 0 or "row" in ${_ids(tail)})`, _TAGS, _NAMES),
        view([V.id, '/marks'], sql`select "row", "col", "start", "stop", "name", "value" from "_mark" where "page" = ${$('page')} and "row" in ${_ids(tail)}`, _TAGS, _NAMES),
]

export const sync: Record<string, Item[]> = {
        open: [
                ins(OP.pull),
                ins(OP.open),
                run(sql`pragma journal_mode = memory`),
                run(sql`pragma temp_store = memory`),
                run(sql`pragma max_page_count = ${sql.raw(String(LIMIT))}`),
                run(create(style)),
                run(create(mark)),
                run(create(meta)),
                ins(OP.drop, ['window']),
                view(['pages'], _PAGES, []),
                view(['meta'], _META, []),
                REFRESH,
                FORGET,
        ],
        save: [
                ins(OP.stat),
                when([acc('dirty'), '>', 0], 'end'),
                when([acc('base'), '>', CHUNK], 'merge'),
                when([acc('next'), '>=', CHUNK], 'push'),
                when([V.light, '=', false], 'full'),
                label('merge'),
                ins(OP.merge),
                jump('end'),
                label('push'),
                ins(OP.push),
                jump('end'),
                label('full'),
                ins(OP.fail, 'store full'),
                label('end'),
                ins(OP.stat),
        ],
        window: [
                when([V.isFirst, '=', true], 'given'),
                into(run(_FIRST), 1),
                jump('listed'),
                label('given'),
                into(run(_GIVEN), 1),
                label('listed'),
                when([V.isSorted, '=', false], 'sorted'),
                ..._shown(_PLAIN),
                jump('rest'),
                label('sorted'),
                ..._shown(_SORTED),
                label('rest'),
                view([V.id, '/cols'], _COLS, _TAGS),
                view([V.id, '/last'], sql`select max("_id") from ${id('page')}`, _TAGS, _NAMES),
                view([V.id, '/page'], sql`select ${$('page')}`, _TAGS),
        ],
        verify: [ins(OP.fetch), run(sql`pragma integrity_check`)],
        publish: [ins(OP.fetch), ins(OP.mirror)],
        sql: [ins(OP.read, V.text, ROWS, BUDGET)],
        exec: [
                BEGIN,
                ins(OP.read, V.text, ROWS, BUDGET, 0, 1),
                mute(run(sql`delete from "_style" where "page" not in (${_TABLES})`)),
                mute(run(sql`delete from "_mark" where "page" not in (${_TABLES})`)),
                COMMIT,
                ins(OP.drop, ['window']),
                REFRESH,
                FORGET,
        ],
        query: [ins(OP.sql, [V.text, V.params, V.names])],
        apply: [BEGIN, ins(OP.batch, V.steps), COMMIT, REFRESH],
        leave: [ins(OP.drop, ['id:', V.id])],
        undo: [ins(OP.undo, V.id)],
        redo: [ins(OP.redo, V.id)],
}
