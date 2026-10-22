import { flow } from '../slide/utils/layout'
import type { Model } from '../slide/model'
import type { ColDef } from '../excel/types'
import type { FieldEntry, RowEntry } from './types'
export const createForm = (m: Model) => {
        const { ai } = m
        const rowPath = (rid: string, pid = ai.page) => `pages/${pid}/rows/${rid}`
        const row = (rid: string, pid = ai.page): RowEntry | undefined => ai[rowPath(rid, pid)]
        const rows = (pid = ai.page): RowEntry[] => ai.rows(`pages/${pid}/rows/`).sort((a: RowEntry, b: RowEntry) => b.at - a.at)
        const alive = (pid = ai.page): RowEntry[] => rows(pid).filter((r) => !r.trashed)
        const fields = (pid = ai.page): FieldEntry[] => {
                const out: FieldEntry[] = []
                m.sections(pid).forEach((s) => {
                        const els = m.elements(s.id, pid)
                        const places = flow(els)
                        els.forEach((el, i) => {
                                if (el.kind === 'field') out.push({ ...(el as any), start: places[i].start })
                                if (el.kind === 'group') m.groupItems(s.id, el.id, pid).forEach((kid) => kid.kind === 'field' && out.push(kid as any))
                        })
                })
                return out
        }
        const cols = (pid = ai.page): ColDef[] => fields(pid).filter((f) => f.field !== 'label' && f.field !== 'space' && f.field !== 'hr').map((f) => ({ id: f.id, name: f.title, kind: f.field, options: f.options, unit: f.unit, locked: f.field === 'created' || f.field === 'updated' }))
        const valueOf = (r: RowEntry, f: ColDef): string => {
                if (f.kind === 'created') return new Date(r.at).toISOString()
                if (f.kind === 'updated') return new Date(r.values?.updated ? Number(r.values.updated) : r.at).toISOString()
                return r.values?.[f.id] ?? ''
        }
        const titleOf = (r: RowEntry, pid = ai.page): string => {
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
        return { rowPath, row, rows, alive, fields, cols, valueOf, titleOf, put, patch }
}
export type Form = ReturnType<typeof createForm>
