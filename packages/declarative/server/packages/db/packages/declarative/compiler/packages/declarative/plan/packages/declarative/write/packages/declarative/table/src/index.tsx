import { and, eq, sql } from 'drizzle-orm'
import { ins, into, label, reg } from '@ai-ax/share'
import { OP } from '@ai-ax/server-db-share'
import { $, BEGIN, CELL, COMMIT, FORGET, NAMES, PAGE, REFRESH, V, db, id, mark, run, style, when } from '@ai-ax/server-db-compiler-plan-share'
import type { Item } from '@ai-ax/share'

const _ORDERS = sql`"page" = ${$('page')} and "row" = 0 and "name" = 'order'`

const _LAST = sql`insert into "_style" ("page", "row", "col", "name", "value") select ${$('page')}, 0, ${$('col')}, 'order', max(cast("value" as real)) + 1 from "_style" where ${_ORDERS} having count(*) > 0`

const _RANKED = sql`insert into "_style" ("page", "row", "col", "name", "value") select ${$('page')}, 0, i."name", 'order', i."cid" from pragma_table_info(${$('page')}) i where i."cid" > 0 on conflict do nothing`

const _MIDDLE = sql`update "_style" set "value" = (select (coalesce((select max(cast(s."value" as real)) from "_style" s where s."page" = ${$('page')} and s."row" = 0 and s."name" = 'order' and cast(s."value" as real) < b."o"), b."o" - 1) + b."o") / 2 from (select cast("value" as real) as "o" from "_style" where ${_ORDERS} and "col" = ${$('before')}) b) where ${_ORDERS} and "col" = ${$('col')} and exists (select 1 from "_style" where ${_ORDERS} and "col" = ${$('before')})`

const _on = (table: typeof style | typeof mark) => and(eq(table.page, $('page')), eq(table.col, $('col')))

const _moved = (table: string): Item => run(sql`insert into ${sql.identifier(table)} select ${$('name')}, ${sql.raw(table === '_style' ? '"row", "col", "name", "value"' : '"row", "col", "start", "name", "stop", "value"')} from ${sql.identifier(table)} where "page" = ${$('page')}`)

export const table: Record<string, Item[]> = {
        'page.add': [run(sql`create table ${id('page')} ("_id" integer primary key autoincrement)`, PAGE), REFRESH],
        'page.del': [
                BEGIN,
                run(sql`drop table ${id('page')}`, PAGE),
                run(db.delete(style).where(eq(style.page, $('page')))),
                run(db.delete(mark).where(eq(mark.page, $('page')))),
                COMMIT,
                ins(OP.drop, ['page:', V.page]),
                REFRESH,
                FORGET,
        ],
        'page.name': [
                BEGIN,
                run(sql`alter table ${id('page')} rename to ${id('name')}`, { page: V.page, name: V.name }),
                run(sql`update "_style" set "page" = ${$('name')} where "page" = ${$('page')}`),
                run(sql`update "_mark" set "page" = ${$('name')} where "page" = ${$('page')}`),
                COMMIT,
                ins(OP.drop, ['page:', V.page]),
                REFRESH,
                FORGET,
        ],
        'page.copy': [
                into(run(NAMES), 1),
                BEGIN,
                run(sql`create table ${id('name')} ("_id" integer primary key autoincrement${id('defs')})`, { name: V.name, defs: [reg('1.*.0'), ', # text'] }),
                run(sql`insert into ${id('name')} select * from ${id('page')}`, { page: V.page, name: V.name }),
                _moved('_style'),
                _moved('_mark'),
                COMMIT,
                REFRESH,
        ],
        'col.add': [
                BEGIN,
                run(sql`alter table ${id('page')} add column ${id('col')} text`, CELL),
                run(_LAST),
                when([V.before, '!=', ''], 'done'),
                run(_RANKED),
                run(_MIDDLE),
                label('done'),
                COMMIT,
                REFRESH,
        ],
        'col.del': [
                BEGIN,
                run(sql`alter table ${id('page')} drop column ${id('col')}`, CELL),
                run(db.delete(style).where(_on(style))),
                run(db.delete(mark).where(_on(mark))),
                COMMIT,
                ins(OP.drop, ['page:', V.page]),
                REFRESH,
                FORGET,
        ],
        'col.name': [
                when([V.col, '!=', V.name], 'same'),
                BEGIN,
                run(sql`alter table ${id('page')} rename column ${id('col')} to ${id('name')}`, { ...CELL, name: V.name }),
                run(sql`update "_style" set "col" = ${$('name')} where "page" = ${$('page')} and "col" = ${$('col')}`),
                run(sql`update "_mark" set "col" = ${$('name')} where "page" = ${$('page')} and "col" = ${$('col')}`),
                COMMIT,
                ins(OP.drop, ['page:', V.page]),
                REFRESH,
                FORGET,
                label('same'),
        ],
        'col.clear': [
                BEGIN,
                run(sql`update ${id('page')} set ${id('col')} = null`, CELL),
                run(db.delete(mark).where(_on(mark))),
                COMMIT,
                REFRESH,
                FORGET,
        ],
}
