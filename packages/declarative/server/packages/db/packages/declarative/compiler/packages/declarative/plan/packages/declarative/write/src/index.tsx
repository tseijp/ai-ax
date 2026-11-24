import { and, eq, sql } from 'drizzle-orm'
import { ins } from '@ai-ax/share'
import { OP } from '@ai-ax/server-db-share'
import { toCell, toKey, toStyle } from '@ai-ax/server-db-compiler-share'
import { BEGIN, COMMIT, FORGET, REFRESH, db, id, list, mark, meta, query, run, style } from '@ai-ax/server-db-compiler-plan-share'
import { table } from '@ai-ax/server-db-compiler-plan-write-table'
import type { Code } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-db-share'

const _at = (found: typeof style | typeof mark, { page, row }: Op) => and(eq(found.page, page), eq(found.row, row))

const _in = (found: typeof style | typeof mark, op: Op) => and(_at(found, op), eq(found.col, op.col))

const _hasRow = ({ page, row }: Op) => sql`exists (select 1 from ${id(page)} where "_id" = ${row})`

const _hasCol = ({ page, col }: Op) => sql`exists (select 1 from pragma_table_info(${page}) where "name" = ${col} collate nocase)`

const _track = (op: Op, here: any, key: string, read: any, value: string, write: Code[]): Code[] => {
        const body: Code[] = [ins(OP.fill, [key, ...query(read)]), ...write, ins(OP.set, [key, value, op.id]), REFRESH]
        if (op.isEcho) return [...write, REFRESH]
        return [run(sql`select 1 where ${here}`), ins(OP.unless, null, 0, body.length + 2), ...body]
}

const _runs = ({ text, marks }: Op): any[][] => marks.map(([start, stop, name, value]: any[]) => [start, Math.min(stop, (text ?? '').length), name, value]).filter(([start, stop]: number[]) => start < stop)

const _cell = (op: Op): Code[] => [
        BEGIN,
        run(sql`update ${id(op.page)} set ${id(op.col)} = ${op.text} where "_id" = ${op.row} and ${id(op.col)} is not ${op.text}`),
        run(db.delete(mark).where(_in(mark, op))),
        ..._runs(op).map(([start, stop, name, value]) => run(sql`insert into "_mark" ("page", "row", "col", "start", "name", "stop", "value") select ${op.page}, ${op.row}, ${op.col}, ${start}, ${name}, ${stop}, ${value} where ${_hasRow(op)}`)),
        COMMIT,
]

const _style = (op: Op): Code[] => {
        if (op.value === null) return [run(db.delete(style).where(and(_in(style, op), eq(style.name, op.name))))]
        return [run(sql`insert into "_style" ("page", "row", "col", "name", "value") values (${op.page}, ${op.row}, ${op.col}, ${op.name}, ${op.value}) on conflict ("page", "row", "col", "name") do update set "value" = excluded."value"`)]
}

export const write = {
        ...table,
        'row.add': ({ page }: Op): Code[] => [run(sql`insert into ${id(page)} default values returning "_id"`), REFRESH],
        'row.del': (op: Op): Code[] => [
                BEGIN,
                run(sql`delete from ${id(op.page)} where "_id" = ${op.row}`),
                run(db.delete(style).where(_at(style, op))),
                run(db.delete(mark).where(_at(mark, op))),
                COMMIT,
                REFRESH,
                FORGET,
        ],
        cell: (op: Op): Code[] => {
                const read = sql`select p.${id(op.col)}, m."start", m."stop", m."name", m."value" from ${id(op.page)} p left join "_mark" m on m."page" = ${op.page} and m."row" = p."_id" and m."col" = ${op.col} where p."_id" = ${op.row} order by m."start", m."name"`
                return _track(op, _hasRow(op), toKey('cell', op.page, op.row, op.col), read, toCell(op.text, _runs(op)), _cell(op))
        },
        style: (op: Op): Code[] => {
                const read = db.select({ value: style.value }).from(style).where(and(_in(style, op), eq(style.name, op.name)))
                const here = op.row === 0 ? _hasCol(op) : sql`${_hasRow(op)} and ${_hasCol(op)}`
                return _track(op, here, toKey('style', op.page, op.row, op.col, op.name), read, toStyle(op.value), _style(op))
        },
        meta: ({ key, value }: Op): Code[] => {
                if (value === null) return [run(db.delete(meta).where(eq(meta.key, key))), REFRESH]
                return [run(db.insert(meta).values({ key, value }).onConflictDoUpdate({ target: meta.key, set: { value } })), REFRESH]
        },
        import: ({ page, names, rows }: Op): Code[] => [
                BEGIN,
                run(sql`create table if not exists ${id(page)} ("_id" integer primary key autoincrement, ${list(names.map((name: string) => sql`${id(name)} text`))})`),
                run(sql`insert into ${id(page)} (${list(names.map(id))}) select ${list(names.map((_: string, index: number) => sql`value ->> ${index}`))} from json_each(${JSON.stringify(rows)})`),
                COMMIT,
                REFRESH,
        ],
}
