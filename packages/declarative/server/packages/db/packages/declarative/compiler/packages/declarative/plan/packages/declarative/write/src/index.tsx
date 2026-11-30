import { and, eq, sql } from 'drizzle-orm'
import { ins, into, label, reg } from '@ai-ax/share'
import { OP } from '@ai-ax/server-db-share'
import { $, BEGIN, CELL, COMMIT, FORGET, HAS_COL, HAS_ROW, NAMES, PAGE, REFRESH, V, db, fill, id, jump, mark, note, run, style, unless, when } from '@ai-ax/server-db-compiler-plan-share'
import { table } from '@ai-ax/server-db-compiler-plan-write-table'
import type { Item } from '@ai-ax/share'

const _NONE = sql`select 1 where 0`

const _READ_CELL = sql`select p.${id('col')}, m."start", m."stop", m."name", m."value" from ${id('page')} p left join "_mark" m on m."page" = ${$('page')} and m."row" = p."_id" and m."col" = ${$('col')} where p."_id" = ${$('row')} order by m."start", m."name"`

const _READ_STYLE = db.select({ value: style.value }).from(style).where(and(eq(style.page, $('page')), eq(style.row, $('row')), eq(style.col, $('col')), eq(style.name, $('name'))))

const _PAIRS = { page: V.page, pairs: [reg('1.*.0'), ', %, #'] }

const _CELL_KEY = ['cell', V.page, V.row, V.col]

const _STYLE_KEY = ['style', V.page, V.row, V.col, V.name]

const _readRow = (row: string) => sql`select json_object('_id', "_id"${id('pairs')}) from ${id('page')} where "_id" = ${$(row)}`

const _at = (found: typeof style | typeof mark) => and(eq(found.page, $('page')), eq(found.row, $('row')))

const _shift = (name: string): Item[] => [
        run(sql`update ${sql.identifier(name)} set "row" = -("row" + 1) where "page" = ${$('page')} and "row" >= ${$('at')}`),
        run(sql`update ${sql.identifier(name)} set "row" = -"row" where "page" = ${$('page')} and "row" < 0`),
]

const _CELL: Item[] = [
        BEGIN,
        run(sql`update ${id('page')} set ${id('col')} = ${$('text')} where "_id" = ${$('row')} and ${id('col')} is not ${$('text')}`, CELL),
        run(db.delete(mark).where(and(_at(mark), eq(mark.col, $('col'))))),
        run(sql`insert into "_mark" ("page", "row", "col", "start", "name", "stop", "value") select ${$('page')}, ${$('row')}, ${$('col')}, j."value" ->> 0, j."value" ->> 2, min(j."value" ->> 1, length(${$('text')})), j."value" ->> 3 from json_each(${$('marks')}) j where j."value" ->> 0 < min(j."value" ->> 1, length(${$('text')})) and ${HAS_ROW}`, PAGE),
        COMMIT,
]

const _STYLE: Item[] = [
        when([V.value, '!=', null], 'gone'),
        run(sql`insert into "_style" ("page", "row", "col", "name", "value") values (${$('page')}, ${$('row')}, ${$('col')}, ${$('name')}, ${$('value')}) on conflict ("page", "row", "col", "name") do update set "value" = excluded."value"`),
        jump('kept'),
        label('gone'),
        run(db.delete(style).where(and(_at(style), eq(style.col, $('col')), eq(style.name, $('name'))))),
        label('kept'),
]

const _GONE: Item[] = [run(sql`delete from ${id('page')} where "_id" = ${$('row')}`, PAGE), run(db.delete(style).where(_at(style))), run(db.delete(mark).where(_at(mark)))]

export const write: Record<string, Item[]> = {
        ...table,
        'row.add': [
                when([V.at, '=', 0], 'insert'),
                into(run(NAMES), 1),
                into(run(sql`insert into ${id('page')} default values returning "_id"`, PAGE), 2),
                fill(['row', V.page, reg('2.0.0')], _NONE),
                note(['row', V.page, reg('2.0.0')], _readRow('@2.0.0'), _PAIRS),
                REFRESH,
                ins(OP.say, reg('2')),
                jump('end'),
                label('insert'),
                BEGIN,
                run(sql`update ${id('page')} set "_id" = -("_id" + 1) where "_id" >= ${$('at')}`, PAGE),
                run(sql`update ${id('page')} set "_id" = -"_id" where "_id" < 0`, PAGE),
                run(sql`insert into ${id('page')} ("_id") values (${$('at')})`, PAGE),
                ..._shift('_style'),
                ..._shift('_mark'),
                COMMIT,
                REFRESH,
                FORGET,
                ins(OP.say, [[V.at]]),
                label('end'),
        ],
        'row.del': [into(run(NAMES), 1), fill(['row', V.page, V.row], _readRow('row'), _PAIRS), BEGIN, ..._GONE, COMMIT, note(['row', V.page, V.row], _readRow('row'), _PAIRS), REFRESH],
        'row.clear': [into(run(NAMES), 1), BEGIN, run(sql`update ${id('page')} set "_id" = "_id"${id('sets')} where "_id" = ${$('row')} and (0${id('some')})`, { page: V.page, sets: [reg('1.*.0'), ', # = null'], some: [reg('1.*.0'), ' or # is not null'] }), run(db.delete(mark).where(_at(mark))), COMMIT, REFRESH, FORGET],
        cell: [run(sql`select 1 where ${HAS_ROW} and ${HAS_COL}`, PAGE), unless('end'), fill(_CELL_KEY, _READ_CELL, CELL), ..._CELL, note(_CELL_KEY, _READ_CELL, CELL), REFRESH, label('end')],
        style: [run(sql`select 1 where (${$('row')} = 0 or ${HAS_ROW}) and ${HAS_COL}`, PAGE), unless('end'), fill(_STYLE_KEY, _READ_STYLE), ..._STYLE, note(_STYLE_KEY, _READ_STYLE), REFRESH, label('end')],
        meta: [
                when([V.value, '!=', null], 'gone'),
                run(sql`insert into "_meta" ("key", "value") values (${$('key')}, ${$('value')}) on conflict ("key") do update set "value" = excluded."value"`),
                jump('kept'),
                label('gone'),
                run(sql`delete from "_meta" where "key" = ${$('key')}`),
                label('kept'),
                REFRESH,
        ],
        import: [
                BEGIN,
                run(sql`create table if not exists ${id('page')} ("_id" integer primary key autoincrement${id('defs')})`, { page: V.page, defs: [V.names, ', # text'] }),
                run(sql`insert into ${id('page')} ("_id"${id('cols')}) select null${id('picks')} from json_each(${$('rows')}) j`, { page: V.page, cols: [V.names, ', #'], picks: [V.names, ', j."value" ->> @'] }),
                COMMIT,
                REFRESH,
        ],
        absorb: [
                run(sql`select 1 where (select count(*) from pragma_table_info(${$('page')}) i join json_each(${$('names')}) j on j."value" = i."name" where i."cid" > 0) = json_array_length(${$('names')})`),
                unless('end'),
                BEGIN,
                run(sql`insert into ${id('page')} ("_id"${id('cols')}) select null${id('picks')} from json_each(${$('rows')}) j`, { page: V.page, cols: [V.names, ', #'], picks: [V.names, ', j."value" ->> @'] }),
                COMMIT,
                REFRESH,
                ins(OP.say, true),
                label('end'),
        ],
        'echo.cell': [..._CELL, REFRESH],
        'echo.style': [..._STYLE, REFRESH],
        'echo.row': [
                BEGIN,
                ..._GONE,
                when([V.isAlive, '=', true], 'done'),
                run(sql`insert into ${id('page')} ("_id"${id('cols')}) select ${$('row')}${id('picks')} from (select ${$('values')} as "_v") j`, { page: V.page, cols: [V.names, ', #'], picks: [V.names, ', j."_v" ->> @'] }),
                label('done'),
                COMMIT,
                REFRESH,
        ],
}
