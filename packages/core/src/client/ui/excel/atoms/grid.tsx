import { useEffect, useRef, useState } from 'react'
import { useClient } from '../../utils/client'
import { Drop, Icon, add, ask, check, closeIcon, confirm } from '../../utils/atoms'
import { CELL, COLS, GUTTER, HEAD, ROWS, addChartLabel, addRowLabel, colMenu, insertColLabel, kindMenu, letters, nameAsk, optionsAsk, removeColAsk, removeColLabel, rowMenu } from '../const'
import { inSel, laneAt, lanesOf, norm, readCell } from '../utils/lanes'
import { Editor, Td } from './cell'
import { Bars } from './bars'
import { barChart } from '../icons'
import type { Bar, Sheet } from '../types'
import type { ColDef } from '../types'
import type { Item } from '../../utils/atoms'
import type { Scope } from '../context'
export const createGrid = (scope: Scope, parts: any) => {
        const { ai } = scope
        const optionItems = (col: ColDef | undefined, value: string): Item[] =>
                [{ id: '', label: '（空白）' }, ...(col?.options ?? []).map((o) => ({ id: o, label: o }))].map((m) => ({
                        ...m,
                        icon: value
                                .split(',')
                                .map((x) => x.trim())
                                .includes(m.id)
                                ? check
                                : undefined,
                }))
        const Resize = ({ onSpan }: { onSpan: (delta: number) => void }) => (
                <span
                        className="absolute inset-y-0 -right-[3px] z-30 w-[6px] cursor-col-resize hover:bg-ink/30"
                        onMouseDown={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                const x0 = e.clientX
                                const up = (ev: MouseEvent) => {
                                        window.removeEventListener('mouseup', up)
                                        const d = Math.round((ev.clientX - x0) / CELL)
                                        if (d !== 0) onSpan(d)
                                }
                                window.addEventListener('mouseup', up)
                        }}
                />
        )
        const Grid = ({ sheet, chart, onChart }: { sheet: Sheet; chart?: boolean; onChart?: () => void }) => {
                const { sel, editing, shellMenu } = useClient(ai)
                const [pop, setPop] = useState<{ id: string; col: number; row: number } | null>(null)
                const ref = useRef<HTMLDivElement>(null)
                const drag = useRef(false)
                const cols = sheet.cols()
                const lanes = lanesOf(cols)
                const rows = Math.max(ROWS, sheet.rows() + 6)
                const squares = Array.from({ length: COLS }, (_, i) => i)
                const laneOf = (c: number) => laneAt(lanes, c)
                const colOf = (c: number) => {
                        const l = laneOf(c)
                        return l ? cols[l.col] : undefined
                }
                const startOf = (c: number) => laneOf(c)?.start ?? c
                const widthOf = (c: number) => (laneOf(c)?.span ?? 1) * CELL
                const value = (c: number, r: number) => readCell(sheet, lanes, c, r)
                const dated = (c: number, r: number) => !!sheet.setBar && !laneOf(c) && r > 1
                const pick = (c: number, r: number) => (e: any) => {
                        if (e.button === 2) return void ai.set_selection({ col: letters[c], row: r })
                        drag.current = true
                        ref.current?.focus()
                        if (e.shiftKey) return void ai.set_selection({ col: letters[sel.col], row: sel.row, endCol: letters[c], endRow: r })
                        void ai.set_selection({ col: letters[c], row: r })
                }
                const over = (c: number, r: number) => () => drag.current && void ai.set_selection({ col: letters[sel.col], row: sel.row, endCol: letters[c], endRow: r })
                useEffect(() => {
                        const up = () => (drag.current = false)
                        window.addEventListener('mouseup', up)
                        return () => window.removeEventListener('mouseup', up)
                }, [])
                const open = (c: number, r: number) => (dated(c, r) ? void ai.set_bar({ row: r, from: letters[c], to: letters[c] }) : void ai.edit_cell({ col: letters[c], row: r }))
                const commit = (c: number, r: number) => (v: string, move: number) => {
                        if (v !== value(c, r)) void ai.set_cell({ col: letters[c], row: r, value: v })
                        void ai.edit_cell({})
                        if (move) void ai.set_selection({ col: letters[c], row: Math.min(rows, r + move) })
                }
                const step = (c: number, dc: number) => {
                        if (dc > 0) return Math.min(COLS - 1, startOf(c) + (laneOf(c)?.span ?? 1))
                        if (dc < 0) return Math.max(0, startOf(startOf(c) - 1))
                        return c
                }
                const onKey = (e: any) => {
                        if (editing) return
                        const meta = e.ctrlKey || e.metaKey
                        if (meta && e.key === 'z') return (e.preventDefault(), void ai.undo({}))
                        if (meta && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) return (e.preventDefault(), void ai.redo({}))
                        const arrows: any = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], Tab: [1, 0] }
                        if (arrows[e.key]) {
                                e.preventDefault()
                                const [dc, dr] = arrows[e.key]
                                const from = e.shiftKey && e.key !== 'Tab' ? { c: sel.endCol, r: sel.endRow } : { c: sel.col, r: sel.row }
                                const nc = step(from.c, dc)
                                const nr = Math.max(1, Math.min(rows, from.r + dr))
                                if (e.shiftKey && e.key !== 'Tab') return void ai.set_selection({ col: letters[sel.col], row: sel.row, endCol: letters[nc], endRow: nr })
                                return void ai.set_selection({ col: letters[nc], row: nr })
                        }
                        if (e.key === 'Enter' || e.key === 'F2') return (e.preventDefault(), open(sel.col, sel.row))
                        if (e.key === 'Delete' || e.key === 'Backspace') return (e.preventDefault(), void ai.clear_cells({}))
                        if (e.key === ' ' && colOf(sel.col)?.kind === 'check') return (e.preventDefault(), void ai.set_cell({ col: letters[sel.col], row: sel.row, value: value(sel.col, sel.row) === 'true' ? 'false' : 'true' }))
                        if (e.key.length === 1 && !meta) return (e.preventDefault(), void ai.edit_cell({ col: letters[sel.col], row: sel.row, value: e.key }))
                }
                const menuAt = (id: string, c: number, r: number) => (e: any) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setPop({ id, col: c, row: r })
                        void ai.set_shell_menu({ id: `excel:${id}:${c}:${r}` })
                }
                const closePop = () => (setPop(null), void ai.set_shell_menu({ id: '' }))
                const pickOption = (c: number, r: number) => (m: Item) => {
                        const col = colOf(c)
                        const cur = value(c, r)
                        if (col?.kind !== 'multi') return (closePop(), void ai.set_cell({ col: letters[c], row: r, value: m.id }))
                        const parts = cur
                                .split(',')
                                .map((x) => x.trim())
                                .filter(Boolean)
                        const next = m.id === '' ? [] : parts.includes(m.id) ? parts.filter((x) => x !== m.id) : [...parts, m.id]
                        void ai.set_cell({ col: letters[c], row: r, value: next.join(', ') })
                }
                const removeCol = (c: number) => confirm(removeColAsk) && void ai.remove_col({ col: letters[c] })
                const pickColMenu = (c: number) => (m: Item) => {
                        const col = colOf(c)
                        closePop()
                        if (m.id === 'sort-asc') return void ai.set_sort({ col: col?.id ?? letters[c], dir: 'asc' })
                        if (m.id === 'sort-desc') return void ai.set_sort({ col: col?.id ?? letters[c], dir: 'desc' })
                        if (m.id === 'group') return void ai.set_group({ col: col?.id ?? '' })
                        if (m.id === 'filter') return void ai.set_filter({ col: col?.id ?? '', value: value(c, sel.row) })
                        if (m.id === 'kind') return (setPop({ id: 'kind', col: c, row: 0 }), void ai.set_shell_menu({ id: `excel:kind:${c}:0` }))
                        if (m.id === 'options') {
                                const text = ask(optionsAsk, (col?.options ?? []).join(', '))
                                if (text !== null)
                                        void ai.set_col({
                                                col: letters[c],
                                                options: text
                                                        .split(/[,、]/)
                                                        .map((x) => x.trim())
                                                        .filter(Boolean),
                                        })
                                return
                        }
                        if (m.id === 'rename') {
                                const name = ask(nameAsk, col?.name ?? '')
                                if (name) void ai.set_col({ col: letters[c], name })
                                return
                        }
                        if (m.id === 'insert') return void ai.insert_col({ col: letters[c] })
                        if (m.id === 'remove') return removeCol(c)
                }
                const pickRowMenu = (r: number) => (m: Item) => {
                        closePop()
                        if (m.id === 'insert') return void ai.add_table_row({ row: r })
                        if (m.id === 'remove') return void ai.remove_table_row({ row: r })
                        if (m.id === 'clear') return (void ai.set_selection({ col: 'A', row: r, endCol: letters[COLS - 1], endRow: r }), void ai.clear_cells({}))
                }
                const bars: Bar[] = (sheet.bars?.() ?? []).map((b) => ({ ...b, row: b.row + 2 }))
                const n = norm(sel)
                const isOpen = (id: string, c: number, r: number) => pop?.id === id && pop.col === c && pop.row === r && shellMenu === `excel:${id}:${c}:${r}`
                const selLane = laneOf(sel.col)
                const hintLeft = GUTTER + (selLane ? (selLane.start + selLane.span) * CELL : (sel.col + 1) * CELL)
                return (
                        <div className="relative flex min-h-0 flex-1 flex-col">
                                <div ref={ref} data-grid tabIndex={0} className="relative min-h-0 flex-1 overflow-auto rounded-xl border border-edge bg-white outline-none" onKeyDown={onKey}>
                                        <div className="sticky top-0 z-30 flex" style={{ height: HEAD }}>
                                                <div className="sticky left-0 z-40 shrink-0 border-b border-r border-line bg-band" style={{ width: GUTTER }} />
                                                {squares.map((c) => (
                                                        <div key={c} className={`relative flex shrink-0 cursor-pointer items-center justify-center border-b border-r border-line text-[11px] ${c >= n.col && c <= n.endCol ? 'bg-[#dbe3f5] text-ink' : 'bg-band text-mute'}`} style={{ width: CELL }} onClick={() => void ai.set_selection({ col: letters[c], row: 1, endCol: letters[c], endRow: rows })} onContextMenu={menuAt('col', c, 0)}>
                                                                {letters[c]}
                                                                {isOpen('col', c, 0) && <Drop align="left" cls="w-56" items={colMenu(!!colOf(c) && !!sheet.setCol)} pick={pickColMenu(startOf(c))} />}
                                                                {isOpen('kind', c, 0) && <Drop align="left" cls="w-48" items={kindMenu} value={colOf(c)?.kind} pick={(m) => (closePop(), void ai.set_col({ col: letters[startOf(c)], kind: m.id }))} />}
                                                        </div>
                                                ))}
                                                {sheet.setCol && selLane && (
                                                        <div className="absolute top-0 z-40 flex h-full items-center gap-0.5" style={{ left: hintLeft - 2 }}>
                                                                <button title={insertColLabel} onClick={() => void ai.insert_col({ col: letters[selLane.start] })} className="flex h-5 w-5 items-center justify-center rounded-full border border-edge bg-white text-mute shadow hover:text-ink">
                                                                        <Icon name={add} size={14} />
                                                                </button>
                                                                <button title={removeColLabel} onClick={() => removeCol(selLane.start)} className="flex h-5 w-5 items-center justify-center rounded-full border border-edge bg-white text-mute shadow hover:text-[#c5221f]">
                                                                        <Icon name={closeIcon} size={14} />
                                                                </button>
                                                        </div>
                                                )}
                                        </div>
                                        <div className="relative">
                                                {Array.from({ length: rows }, (_, i) => i + 1).map((r) => (
                                                        <div key={r} className="flex" style={{ height: CELL }}>
                                                                <div className={`sticky left-0 z-20 flex shrink-0 cursor-pointer items-center justify-center border-b border-r border-line text-[11px] ${r >= n.row && r <= n.endRow ? 'bg-[#dbe3f5] text-ink' : 'bg-band text-mute'}`} style={{ width: GUTTER }} onClick={() => void ai.set_selection({ col: 'A', row: r, endCol: letters[COLS - 1], endRow: r })} onContextMenu={menuAt('row', 0, r)}>
                                                                        {r}
                                                                        {isOpen('row', 0, r) && <Drop align="left" cls="w-48" items={rowMenu} pick={pickRowMenu(r)} />}
                                                                </div>
                                                                {squares.map((c) => {
                                                                        const l = laneOf(c)
                                                                        if (l && l.start !== c) return null
                                                                        const isHead = r === 1 && !!l
                                                                        return (
                                                                                <div key={c} className="relative shrink-0" style={{ width: widthOf(c) }}>
                                                                                        <Td col={colOf(c)} value={value(c, r)} anchor={sel.col === c && sel.row === r} ranged={inSel(sel, c, r) && !(sel.col === c && sel.row === r && n.col === n.endCol && n.row === n.endRow)} head={isHead || (r === 1 && !l)} width={widthOf(c)} onDown={pick(c, r)} onEnter={over(c, r)} onDouble={() => open(c, r)} onMenu={menuAt(isHead ? 'col' : 'cell', c, r)} onChip={menuAt('chip', c, r)} onToggle={() => void ai.set_cell({ col: letters[c], row: r, value: value(c, r) === 'true' ? 'false' : 'true' })} />
                                                                                        {isHead && sheet.setCol && <Resize onSpan={(d) => void ai.set_col({ col: letters[c], width: (l?.span ?? 1) + d })} />}
                                                                                        {editing && editing.col === c && editing.row === r && <Editor value={editing.value} kind={isHead ? 'text' : (colOf(c)?.kind ?? 'text')} width={widthOf(c)} onCommit={commit(c, r)} onCancel={() => void ai.edit_cell({})} />}
                                                                                        {isOpen('chip', c, r) && <Drop align="left" cls="w-48" items={optionItems(colOf(c), value(c, r))} pick={pickOption(c, r)} />}
                                                                                        {isOpen('col', c, r) && r > 0 && <Drop align="left" cls="w-56" items={colMenu(!!colOf(c) && !!sheet.setCol)} pick={pickColMenu(c)} />}
                                                                                        {isOpen('cell', c, r) && <Drop align="left" cls="w-48" items={rowMenu} pick={pickRowMenu(r)} />}
                                                                                </div>
                                                                        )
                                                                })}
                                                        </div>
                                                ))}
                                                <Bars bars={bars} widths={squares.map(() => CELL)} rowTop={(r) => (r - 1) * CELL} onMove={(b, from, to) => void ai.set_bar({ row: b.row, from: letters[from], to: letters[to] })} />
                                        </div>
                                </div>
                                <div className="mt-2 flex shrink-0 items-center gap-2">
                                        {sheet.addRow && (
                                                <button onClick={() => void ai.add_table_row({})} className="flex h-8 items-center gap-1 rounded-lg border border-edge px-3 text-[12px] text-mute hover:bg-pale">
                                                        <Icon name={add} size={16} />
                                                        {addRowLabel}
                                                </button>
                                        )}
                                        {onChart && !chart && (
                                                <button onClick={onChart} className="flex h-8 items-center gap-1 rounded-lg border border-edge px-3 text-[12px] text-mute hover:bg-pale">
                                                        <Icon name={barChart} size={16} />
                                                        {addChartLabel}
                                                </button>
                                        )}
                                </div>
                        </div>
                )
        }
        return { Grid }
}
