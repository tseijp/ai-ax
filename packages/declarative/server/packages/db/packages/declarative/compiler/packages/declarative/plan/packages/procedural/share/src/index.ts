import { Param, Placeholder, SQL, is, sql } from 'drizzle-orm'
import { SQLiteSyncDialect, getTableConfig, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { drizzle } from 'drizzle-orm/sqlite-proxy'
import { SLOT, control, ins } from '@ai-ax/share'
import { OP } from '@ai-ax/server-db-share'
import type { SQLiteTable } from 'drizzle-orm/sqlite-core'
import type { Code } from '@ai-ax/share'

const _dialect = new SQLiteSyncDialect()

const _ref = (name: string) => (name.startsWith('@') ? { $reg: name.slice(1) } : { $: name })

const _slot = (param: any) => {
        if (is(param, Placeholder)) return _ref(param.name)
        if (is(param, Param) && is(param.value, Placeholder)) return _ref(param.value.name)
        return param
}

// @ts-ignore
export const db = drizzle(() => Promise.resolve({ rows: [] }))

export const style = sqliteTable('_style', { page: text('page').notNull(), row: integer('row').notNull(), col: text('col').notNull(), name: text('name').notNull(), value: text('value').notNull() }, (t) => [primaryKey({ columns: [t.page, t.row, t.col, t.name] })])

export const mark = sqliteTable('_mark', { page: text('page').notNull(), row: integer('row').notNull(), col: text('col').notNull(), start: integer('start').notNull(), name: text('name').notNull(), stop: integer('stop').notNull(), value: text('value').notNull() }, (t) => [primaryKey({ columns: [t.page, t.row, t.col, t.start, t.name] })])

export const meta = sqliteTable('_meta', { key: text('key').notNull(), value: text('value').notNull() }, (t) => [primaryKey({ columns: [t.key] })])

export const V = SLOT

export const $ = (name: string): any => sql.placeholder(name)

export const id = (key: string) => sql.identifier(`$${key}`)

export const query = (built: any): [text: string, params: any[]] => {
        const { sql: found, params } = is(built, SQL) ? _dialect.sqlToQuery(built) : built.toSQL()
        return [found, params.map(_slot)]
}

export const run = (built: any, names: Record<string, any> = {}): Code => ins(OP.sql, [...query(built), names])

export const view = (name: any, built: any, tags: any[][], names: Record<string, any> = {}, head: any[] | null = null): Code => ins(OP.view, [name, ...query(built), tags, names, head])

export const fill = (key: any[], built: any, names: Record<string, any> = {}): Code => ins(OP.fill, [key, ...query(built), names])

export const note = (key: any[], built: any, names: Record<string, any> = {}): Code => ins(OP.note, [key, ...query(built), names, V.id])

export const create = (table: SQLiteTable) => {
        const { name, columns, primaryKeys } = getTableConfig(table)
        const cols = columns.map((column) => sql`${sql.identifier(column.name)} ${sql.raw(column.getSQLType())} ${sql.raw(['page', 'col'].includes(column.name) ? 'collate nocase ' : '')}not null`)
        return sql`create table if not exists ${sql.identifier(name)} (${sql.join(cols, sql`, `)}, primary key (${sql.join(primaryKeys[0].columns.map((column) => sql.identifier(column.name)), sql`, `)})) without rowid`
}

export const NAMES = sql`select "name" from pragma_table_info(${$('page')}) where "cid" > 0 order by "cid"`

export const HAS_ROW = sql`exists (select 1 from ${id('page')} where "_id" = ${$('row')})`

export const HAS_COL = sql`exists (select 1 from pragma_table_info(${$('page')}) where "name" = ${$('col')} collate nocase)`

export const PAGE = { page: V.page }

export const CELL = { page: V.page, col: V.col }

export const BEGIN: Code = ins(OP.begin)

export const COMMIT: Code = ins(OP.commit)

export const REFRESH: Code = ins(OP.refresh)

export const FORGET: Code = ins(OP.forget)

export const { unless, when, jump } = control(OP)
