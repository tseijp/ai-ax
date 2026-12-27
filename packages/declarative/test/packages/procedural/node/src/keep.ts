import { rmSync, writeFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const _named = (name: string) => `"${name.replaceAll('"', '""')}"`

export const keep = (to: string, bytes: Uint8Array, tables: Record<string, { cols: string[]; rows: any[][] }>) => {
        const _view = fileURLToPath(`${to}.sqlite`)
        writeFileSync(fileURLToPath(to), bytes)
        rmSync(_view, { force: true })
        const _db = new DatabaseSync(_view)
        for (const [page, { cols, rows }] of Object.entries(tables)) {
                const _cols = ['_id', ...cols].map(_named)
                _db.exec(`create table ${_named(page)} (${_cols.join(', ')})`)
                for (const row of rows) _db.prepare(`insert into ${_named(page)} values (${_cols.map(() => '?').join(', ')})`).run(...row.map((value) => (Number.isInteger(value) ? BigInt(value) : value)))
        }
        _db.close()
}
