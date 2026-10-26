import { z } from 'zod'
import { createForm } from './form'
import { uid } from '../utils/atoms'
import { defaultOptions, defaultTitle } from './const'
import { choosy } from '../excel/const'
import type { Ai } from 'ai-ax'
import type { FormActions, FormInput, RowEntry } from './types'
const rid = z.string().describe('行 (記入 1 件) の id。空文字なら page editor の下書き (行を追加してから書く)')
const page = z.string().optional().describe('ページ id。省略時は表示中のページ')
export const actions = <T extends object>(a: Ai<T>, input: FormInput): Ai<T & FormActions> => {
        const f = createForm(a, input)
        const write = (ai: any, r: RowEntry, field: string, value: string, p: string) => {
                const kind = f.cols(p).find((c) => c.id === field)?.kind
                if (kind === 'text') input.rich.fill(input.rich.ensure(ai, f.richPath(r.id, field, p)), value)
                f.put({ ...r, values: { ...r.values, [field]: value, updated: String(Date.now()) } }, p)
        }
        const open = (ai: any, p: string, id: string) => Object.assign(ai, { page: p, pick: p, row: id, selected: '' })
        return (a as any)
                .action('add_field', ({ field, title, options, id }: { field: string; title?: string; options?: string[]; id?: string }, ai: any) => input.add(ai, { kind: 'field', field, title: title ?? defaultTitle[field] ?? field, ...(choosy(field) ? { options: options ?? defaultOptions } : {}) }, id), '列を追加: 記入欄 (field) をアクティブなセクションの下に追加する。field は kintone と同じ種類 (text / number / radio / select / multi / check / date / datetime / time / link / lookup / table / created / updated) で、記入欄の名前がそのまま table の列名になる。結果にアイテムの key が返り、set_item で title / options / required を変更する', { field: z.string().describe('記入欄の種類'), title: z.string().optional().describe('記入欄の名前 (table の列名になる)'), options: z.array(z.string()).optional().describe('選択肢'), id: z.string().optional().describe('section id') })
                .action(
                        'remove_field',
                        ({ field, page: pid }: { field: string; page?: string }, ai: any) => {
                                const p = pid ?? ai.page
                                const key = f.keyOf(p, field)
                                if (!key) return `not found: ${field}`
                                ai.tx(() => {
                                        f.rows(p).forEach((r) => {
                                                const values = { ...r.values }
                                                delete values[field]
                                                f.put({ ...r, values }, p)
                                                delete ai[`${f.richPath(r.id, field, p)}/rich`]
                                        })
                                        ai.page = p
                                        input.remove(ai, key)
                                })
                                return `removed field ${field} and its values`
                        },
                        '記入欄を削除し、全行からその記入欄の値を取り除く (migration なしの cleanup)。入力済みの値があるときは UI が件数を出して確認する',
                        { field: z.string().describe('記入欄 (field) の id'), page },
                )
                .action('open_field_menu', ({ id }: { id: string }, ai: any) => ((ai.fieldMenu = id), id === '' ? 'field menu closed' : `field menu: ${id}`), '選択中の記入欄 toolbar の dropdown (kind) を開閉する。空文字で閉じる', { id: z.string().describe('dropdown 名。空文字で閉じる') })
                .action(
                        'add_row',
                        ({ values, page: pid, open: show }: { values?: Record<string, string>; page?: string; open?: boolean } = {}, ai: any) => {
                                const p = pid ?? ai.page
                                const r: RowEntry = { id: uid('r'), at: Date.now(), values: {} }
                                ai.tx(() => {
                                        f.put(r, p)
                                        Object.entries(values ?? {}).forEach(([k, v]) => write(ai, f.row(r.id, p)!, k, v, p))
                                        if (show !== false) open(ai, p, r.id)
                                })
                                return f.row(r.id, p)
                        },
                        '行を追加: page (記入欄テンプレート) に 1 行 (記入 1 件 = table の 1 行 = page の instance) を足す。open が false でなければその行の page editor (insert & migration 画面) を開く',
                        { values: z.record(z.string(), z.string()).optional().describe('field id → 値'), page, open: z.boolean().optional().describe('false で table 表示のまま追加だけする') },
                )
                .action(
                        'set_value',
                        ({ row: id, field, value, page: pid }: { row: string; field: string; value: string; page?: string }, ai: any) => {
                                const p = pid ?? ai.page
                                if (id === '') return ai.add_row({ page: p, values: { [field]: value } })
                                const r = f.row(id, p)
                                if (!r) return `not found: ${id}`
                                write(ai, r, field, value, p)
                                return `${id}.${field} = ${value}`
                        },
                        '行の 1 記入欄の値を設定する。row が空文字なら行を追加してから書く',
                        { row: rid, field: z.string().describe('記入欄 (field) の id'), value: z.string().describe('値'), page },
                )
                .action(
                        'remove_row',
                        ({ row: id, page: pid }: { row: string; page?: string }, ai: any) => {
                                const p = pid ?? ai.page
                                const r = f.row(id, p)
                                if (!r) return `not found: ${id}`
                                if (!r.trashed) return (ai.tx(() => (f.put({ ...r, trashed: true, pinned: false }, p), ai.row === id && (ai.row = ''))), 'trashed')
                                ai.tx(() => (ai.wipe(`${f.rowPath(id, p)}/`), delete ai[f.rowPath(id, p)]))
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
                                const p = pid ?? ai.page
                                const r = f.row(id, p)
                                if (!r) return `not found: ${id}`
                                const c = { ...r, id: uid('r'), at: Date.now(), pinned: false, trashed: false }
                                ai.tx(() => {
                                        f.put(c, p)
                                        f.cols(p)
                                                .filter((col) => col.kind === 'text')
                                                .forEach((col) => input.rich.fill(input.rich.ensure(ai, f.richPath(c.id, col.id, p)), f.valueOf(r, col, p)))
                                })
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
                                ai.tx(() => open(ai, p, id))
                                return `opened ${id}`
                        },
                        '行の page editor (insert & migration 画面) を開く。menu 行の [行 ▼] がその行になる',
                        { row: rid, page },
                )
                .action('close_row', (_: any, ai: any) => (ai.tx(() => ((ai.row = ''), (ai.selected = ''))), 'closed'), '[行 ▼] の ❌: 行の page editor を閉じて page の instance 一覧へ戻る')
}
