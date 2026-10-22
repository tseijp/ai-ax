import { decor, stamped } from './const'
import type { ColDef } from '../kind/types'
import type { FieldEntry, FormInput, RowEntry } from './types'
export const uid = (head: string) => head + crypto.randomUUID().slice(0, 6)
export const createForm = (ai: any, input: FormInput) => {
        const rowPath = (rid: string, pid = ai.page) => `pages/${pid}/rows/${rid}`
        const row = (rid: string, pid = ai.page): RowEntry | undefined => ai[rowPath(rid, pid)]
        const touched = (r: RowEntry) => Number(r.values?.updated ?? r.at)
        const rows = (pid = ai.page): RowEntry[] => ai.rows(`pages/${pid}/rows/`).sort((a: RowEntry, b: RowEntry) => touched(b) - touched(a))
        const alive = (pid = ai.page): RowEntry[] => rows(pid).filter((r) => !r.trashed)
        const fields = (pid = ai.page): FieldEntry[] => input.fields(ai, pid)
        const cols = (pid = ai.page): ColDef[] => fields(pid).filter((f) => !decor(f.field)).map((f) => ({ id: f.id, name: f.title, kind: f.field, options: f.options, unit: f.unit, width: f.width, locked: stamped(f.field) }))
        const valueOf = (r: RowEntry, f: { id: string; kind: string }): string => {
                if (f.kind === 'created') return new Date(r.at).toISOString()
                if (f.kind === 'updated') return new Date(r.values?.updated ? Number(r.values.updated) : r.at).toISOString()
                return r.values?.[f.id] ?? ''
        }
        const titleOf = (r: RowEntry, pid = r.page ?? ai.page): string => {
                const f = cols(pid)
                const first = f.find((c) => c.kind === 'text') ?? f[0]
                return (first ? valueOf(r, first) : '').split('\n')[0]
        }
        const put = (r: RowEntry, pid = ai.page) => ((ai[rowPath(r.id, pid)] = r), r)
        const patch = (rid: string, next: Partial<RowEntry>, pid = ai.page) => {
                const r = row(rid, pid)
                if (!r) return undefined
                return put({ ...r, ...next }, pid)
        }
        const keyOf = (pid: string, fid: string): string | undefined => fields(pid).find((f) => f.id === fid)?.key
        return { ai, input, rowPath, row, rows, alive, fields, cols, valueOf, titleOf, put, patch, keyOf }
}
export type Form = ReturnType<typeof createForm>
