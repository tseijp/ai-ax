import { z } from 'zod'
import { createForm } from './utils/model'
import { uid } from '../utils/atoms'
import { defaultOptions, defaultTitle } from './const'
import { choosy } from '../excel/const'
import type { Ai } from 'ai-ax'
import type { FormActions, FormInput, RowEntry } from './types'
const rid = z.string().describe('行 (記入 1 件) の id')
const page = z.string().optional().describe('ページ id。省略時は表示中のページ')
export const actions = <T extends object>(a: Ai<T>, input: FormInput): Ai<T & FormActions> => {
        const f = createForm(a, input)
        return (a as any)
                .action('add_field', ({ field, title, options, id }: { field: string; title?: string; options?: string[]; id?: string }, ai: any) => input.add(ai, { kind: 'field', field, title: title ?? defaultTitle[field] ?? field, ...(choosy(field) ? { options: options ?? defaultOptions } : {}) }, id), '記入欄 (field) をアクティブなセクションの下に追加する。field は kintone と同じ種類 (label / text / number / radio / select / multi / check / date / datetime / time / link / lookup / table / space / hr / created / updated)。結果にアイテムの key が返り、set_item で title / options / required を変更する', { field: z.string().describe('記入欄の種類'), title: z.string().optional().describe('記入欄の名前 (table の列名になる)'), options: z.array(z.string()).optional().describe('選択肢'), id: z.string().optional().describe('section id') })
                .action(
                        'remove_field',
                        ({ field, page: pid }: { field: string; page?: string }, ai: any) => {
                                const p = pid ?? ai.page
                                const key = f.keyOf(p, field)
                                if (!key) return `not found: ${field}`
                                ai.tx(() => {
                                        f.rows(p).forEach((r) => {
                                                if (!(field in (r.values ?? {}))) return
                                                const values = { ...r.values }
                                                delete values[field]
                                                f.put({ ...r, values }, p)
                                        })
                                        ai.page = p
                                        input.remove(ai, key)
                                })
                                return `removed field ${field} and its values`
                        },
                        '記入欄を削除し、全行からその記入欄の値を取り除く (migration なしの cleanup)',
                        { field: z.string().describe('記入欄 (field) の id'), page },
                )
                .action('open_field_menu', ({ id }: { id: string }, ai: any) => ((ai.fieldMenu = id), id === '' ? 'field menu closed' : `field menu: ${id}`), '選択中の記入欄 toolbar の dropdown (kind) を開閉する。空文字で閉じる', { id: z.string().describe('dropdown 名。空文字で閉じる') })
                .action(
                        'add_row',
                        ({ values, page: pid }: { values?: Record<string, string>; page?: string } = {}, ai: any) => {
                                const p = pid ?? ai.page
                                const r: RowEntry = { id: uid('r'), at: Date.now(), values: values ?? {} }
                                ai.tx(() => (f.put(r, p), (ai.page = p), (ai.row = r.id)))
                                return r
                        },
                        '記入欄テンプレートをもとに行 (記入 1 件 = table の 1 行 = 1 item card) を追加して開く',
                        { values: z.record(z.string(), z.string()).optional().describe('field id → 値'), page },
                )
                .action(
                        'set_value',
                        ({ row: id, field, value, page: pid }: { row: string; field: string; value: string; page?: string }, ai: any) => {
                                const p = pid ?? ai.page
                                const r = f.row(id, p)
                                if (!r) return `not found: ${id}`
                                f.put({ ...r, values: { ...r.values, [field]: value, updated: String(Date.now()) } }, p)
                                return `${id}.${field} = ${value}`
                        },
                        '行の 1 記入欄の値を設定する',
                        { row: rid, field: z.string().describe('記入欄 (field) の id'), value: z.string().describe('値'), page },
                )
                .action(
                        'remove_row',
                        ({ row: id, page: pid }: { row: string; page?: string }, ai: any) => {
                                const p = pid ?? ai.page
                                const r = f.row(id, p)
                                if (!r) return `not found: ${id}`
                                if (!r.trashed) return (ai.tx(() => (f.put({ ...r, trashed: true, pinned: false }, p), ai.row === id && (ai.row = ''))), 'trashed')
                                delete ai[f.rowPath(id, p)]
                                return 'removed forever'
                        },
                        '行をゴミ箱へ移す。ゴミ箱の行へ再実行すると完全に削除する',
                        { row: rid, page },
                )
                .action('restore_row', ({ row: id, page: pid }: { row: string; page?: string }, ai: any) => (f.patch(id, { trashed: false }, pid ?? ai.page) ? 'restored' : `not found: ${id}`), 'ゴミ箱の行を復元する', { row: rid, page })
                .action(
                        'pin_row',
                        ({ row: id, page: pid }: { row: string; page?: string }, ai: any) => {
                                const r = f.row(id, pid ?? ai.page)
                                if (!r) return `not found: ${id}`
                                f.put({ ...r, pinned: !r.pinned }, pid ?? ai.page)
                                return r.pinned ? 'unpinned' : 'pinned'
                        },
                        '行のピン留めをトグルする。ピン留めした行は一覧の先頭の固定済み帯に出る',
                        { row: rid, page },
                )
                .action(
                        'copy_row',
                        ({ row: id, page: pid }: { row: string; page?: string }, ai: any) => {
                                const r = f.row(id, pid ?? ai.page)
                                if (!r) return `not found: ${id}`
                                const c = { ...r, id: uid('r'), at: Date.now(), pinned: false, trashed: false }
                                f.put(c, pid ?? ai.page)
                                return c.id
                        },
                        '行を複製する',
                        { row: rid, page },
                )
                .action(
                        'open_row',
                        ({ row: id, page: pid }: { row: string; page?: string }, ai: any) => {
                                const p = pid ?? ai.page
                                if (!f.row(id, p)) return `not found: ${id}`
                                ai.tx(() => ((ai.page = p), (ai.row = id)))
                                return `opened ${id}`
                        },
                        '行を記入欄の入力画面で開く',
                        { row: rid, page },
                )
                .action('close_row', (_: any, ai: any) => ((ai.row = ''), 'closed'), '入力画面を閉じる (入力はすでに保存されている)')
}
