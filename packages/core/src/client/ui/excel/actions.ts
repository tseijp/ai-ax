import { z } from 'zod'
import { COLS, ROWS, indexOf } from './const'
import { addr, laneAt, laneEnd, lanesOf, norm, readCell, writeCell } from './utils/lanes'
import { queryOf, stamped } from './utils/values'
import type { Ai } from 'ai-ax'
import type { ExcelActions, Sheet } from './types'
const col = z.string().describe('列 (A〜AI。方眼紙の 1 マスの文字)')
const row = z.number().describe('行 (1 始まり。1 行目は列名)')
const _clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
const _bounds = (s: Sheet) => ({ cols: Math.max(COLS, laneEnd(lanesOf(s.cols()))), rows: Math.max(ROWS, s.rows() + 6) })
export const actions = <T extends object>(a: Ai<T>, sheet: (ai: any) => Sheet): Ai<T & ExcelActions> =>
        (a as any)
                .action(
                        'set_cell',
                        ({ col: c, row: r, value }: { col: string; row: number; value: string }, ai: any) => {
                                const s = sheet(ai)
                                writeCell(s, lanesOf(s.cols()), indexOf(c), r, value)
                                return `${c}${r} = ${value}`
                        },
                        'table の 1 cell へ文字列を書く。空文字でクリア。1 行目に書くと列名になる。列の種類 (数値 / 日付 / ドロップダウン など) に応じて表示が変わる',
                        { col, row, value: z.string().describe('値') },
                )
                .action(
                        'set_cells',
                        ({ col: c, row: r, values }: { col: string; row: number; values: string[][] }, ai: any) => {
                                const s = sheet(ai)
                                const c0 = indexOf(c)
                                ai.tx(() => values.forEach((line, i) => line.forEach((v, j) => c0 + j < _bounds(s).cols && writeCell(s, lanesOf(s.cols()), c0 + j, r + i, v))))
                                return `wrote ${values.length} rows from ${addr(c0, r)}`
                        },
                        '2 次元配列を左上 cell から一括で書く (csv の貼り付け相当)',
                        { col, row, values: z.array(z.array(z.string())).describe('行ごとの値の配列') },
                )
                .action(
                        'clear_cells',
                        (_: any, ai: any) => {
                                const s = sheet(ai)
                                const lanes = lanesOf(s.cols())
                                const n = norm(ai.sel)
                                ai.tx(() => {
                                        for (let r = Math.max(2, n.row); r <= n.endRow; r++) for (let c = n.col; c <= n.endCol; c++) writeCell(s, lanes, c, r, '')
                                })
                                return `cleared ${addr(n.col, n.row)}:${addr(n.endCol, n.endRow)}`
                        },
                        '選択範囲の値をクリアする (列名の行は残る)',
                )
                .action(
                        'set_selection',
                        ({ col: c, row: r, endCol, endRow }: { col: string; row: number; endCol?: string; endRow?: number }, ai: any) => {
                                const b = _bounds(sheet(ai))
                                const ci = _clamp(indexOf(c), 0, b.cols - 1)
                                const ri = _clamp(r, 1, b.rows)
                                ai.tx(() => ((ai.sel = { col: ci, row: ri, endCol: endCol ? _clamp(indexOf(endCol), 0, b.cols - 1) : ci, endRow: endRow ? _clamp(endRow, 1, b.rows) : ri }), (ai.editing = null)))
                                return `selected ${addr(ci, ri)}${endCol ? `:${endCol}${endRow ?? ri}` : ''}`
                        },
                        'cell または範囲を選択する',
                        { col, row, endCol: col.optional().describe('範囲の終端列'), endRow: row.optional().describe('範囲の終端行') },
                )
                .action(
                        'edit_cell',
                        ({ col: c, row: r, value }: { col?: string; row?: number; value?: string } = {}, ai: any) => {
                                if (!c || r === undefined) return ((ai.editing = null), 'edit closed')
                                const s = sheet(ai)
                                const ci = _clamp(indexOf(c), 0, _bounds(s).cols - 1)
                                ai.tx(() => ((ai.sel = { col: ci, row: r, endCol: ci, endRow: r }), (ai.editing = { col: ci, row: r, value: value ?? readCell(s, lanesOf(s.cols()), ci, r) })))
                                return `editing ${addr(ci, r)}`
                        },
                        'cell の編集 (input 表示) を開始する。col 省略で閉じる',
                        { col: col.optional(), row: row.optional(), value: z.string().optional().describe('編集開始時の初期文字列') },
                )
                .action(
                        'set_col',
                        ({ col: c, kind, options, name, width }: { col: string; kind?: string; options?: string[]; name?: string; width?: number }, ai: any) => {
                                const s = sheet(ai)
                                const l = laneAt(lanesOf(s.cols()), indexOf(c))
                                const def = l ? s.cols()[l.col] : undefined
                                if (!def || !s.setCol) return `no column at ${c}`
                                s.setCol(def.id, { ...(kind ? { kind: kind as any } : {}), ...(options ? { options } : {}), ...(name !== undefined ? { name } : {}), ...(width ? { width } : {}) })
                                return `${c}: ${kind ?? def.kind}`
                        },
                        '列の種類 / 選択肢 / 列名 / 幅 (方眼紙のマス数) を設定する',
                        { col, kind: z.string().optional().describe('text / number / select / multi / radio / check / date / datetime / time / link / percent / yen'), options: z.array(z.string()).optional().describe('ドロップダウンの選択肢'), name: z.string().optional().describe('列名'), width: z.number().optional().describe('幅 (マス数 1〜12)') },
                )
                .action('add_table_row', ({ row: r }: { row?: number } = {}, ai: any) => (sheet(ai).addRow?.(), `row added${r ? ` after ${r}` : ''}`), '末尾に行を追加する (記入欄 1 件 = 1 行)', { row: row.optional() })
                .action('remove_table_row', ({ row: r }: { row: number }, ai: any) => (sheet(ai).removeRow?.(r - 2), `row ${r} removed`), '行を削除する', { row })
                .action(
                        'insert_col',
                        ({ col: c }: { col: string }, ai: any) => {
                                const s = sheet(ai)
                                const l = laneAt(lanesOf(s.cols()), indexOf(c))
                                s.addCol?.(l ? l.col : s.cols().length - 1)
                                return `column added after ${c}`
                        },
                        '列の右に列を挿入する',
                        { col },
                )
                .action(
                        'remove_col',
                        ({ col: c }: { col: string }, ai: any) => {
                                const s = sheet(ai)
                                const l = laneAt(lanesOf(s.cols()), indexOf(c))
                                if (!l) return `no column at ${c}`
                                s.removeCol?.(l.col)
                                return `column ${c} removed`
                        },
                        '列を削除し、その列の入力済みの値も取り除く',
                        { col },
                )
                .action('set_filter', ({ col: c, value }: { col: string; value: string }, ai: any) => (ai.tx(() => Object.assign(ai, stamped(ai, { filterCol: c, filterVal: value }))), c === '' ? 'filter cleared' : `filter: ${c} = ${value}`), 'menu 行の [行 ▼] (table 表示): 列の値が一致する行だけを表示する。空文字で解除', { col: z.string().describe('列 id。空文字で解除'), value: z.string().describe('一致させる値') })
                .action('set_shown', ({ cols }: { cols: string[] }, ai: any) => (ai.tx(() => Object.assign(ai, stamped(ai, { shown: cols }))), cols.length ? `shown: ${cols.join(', ')}` : 'all cols'), 'menu 行の [列 ▼]: 表示する列を絞る。空配列で全列', { cols: z.array(z.string()).describe('列 id の配列') })
                .action('set_sort', ({ col: c, dir }: { col: string; dir?: 'asc' | 'desc' }, ai: any) => (ai.tx(() => Object.assign(ai, stamped(ai, { sortCol: c, sortDir: dir ?? (queryOf(ai).sortCol === c && queryOf(ai).sortDir === 'asc' ? 'desc' : 'asc') }))), c === '' ? 'sort cleared' : `sort: ${c} ${ai.sortDir}`), 'menu 行の [並べ替え ▼]: 列で並べ替える。同じ列を選ぶと昇順 / 降順が反転し、別の列を選ぶとその列の昇順になる。空文字で解除', { col: z.string().describe('列 id。空文字で解除'), dir: z.enum(['asc', 'desc']).optional().describe('方向') })
                .action('set_group', ({ col: c, value }: { col: string; value?: string }, ai: any) => (ai.tx(() => Object.assign(ai, stamped(ai, { group: c, groupVal: c === '' ? '' : (value ?? '') }))), c === '' ? 'group cleared' : `group: ${c}${value ? ` / ${value}` : ''}`), 'menu 行の [行 ▼] (item 表示): 列を選び、さらに値を選ぶと item 一覧がその列の値ごとの kanban (縦の列) になる。value は先頭に表示する列 (lane)。空文字で解除', { col: z.string().describe('列 id。空文字で解除'), value: z.string().optional().describe('先頭に表示する値 (lane)') })
                .action(
                        'set_bar',
                        ({ row: r, from, to }: { row: number; from: string; to: string }, ai: any) => {
                                const s = sheet(ai)
                                const bar = s.bars?.().find((b) => b.row === r - 2)
                                s.setBar?.({ id: bar?.id ?? '', row: r - 2, from: indexOf(from), to: indexOf(to), label: bar?.label ?? '' })
                                return `bar row ${r}: ${from}-${to}`
                        },
                        'ガントチャートの帯 (行のタスクをいつからいつまで行うか) を日付列の範囲で置く',
                        { row, from: col.describe('開始の日付列'), to: col.describe('終了の日付列') },
                )
                .client('import_csv', 'ユーザーのブラウザで csv file を選び、A1 から値を書き込む')
                .client('export_csv', 'table の値を csv としてブラウザでダウンロードする')
