import { useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import * as Y from 'yjs'
import { createLine } from 'ai-ax/client'
import { SQUARE, Sheet, createGrid } from 'ai-ax/client/db'
import { reached } from 'ai-ax/share'
import './style.css'
import type { KeyboardEvent, MouseEvent } from 'react'
import type { Clock } from 'ai-ax/share'

type Event = { type: string; [key: string]: any }

type Item = [label: string, event: Event | null]

const t = (text: string) => text

const doc = new Y.Doc()

const send = (op: object) =>
        fetch('/api/op', { method: 'POST', body: JSON.stringify(op) })
                .then((res) => res.json() as Promise<{ value?: any; error?: string; at: Clock }>)
                .then((out) => reached(doc, out.at).then(() => (out.error ? Promise.reject(new Error(out.error)) : out.value)))

const grid = createGrid({ doc, id: `u${doc.clientID}`, send })

const FILLS = ['', '#fde68a', '#bbf7d0', '#bfdbfe', '#fecaca']

const CARDS: Item[] = [
        ['ページを追加', { type: 'add', kind: 'page', base: 'ページ' }],
        ['行を追加', { type: 'add', kind: 'row' }],
        ['列を追加', { type: 'add', kind: 'col', base: '列' }],
        ['ページを削除', { type: 'remove', kind: 'page' }],
        ['行を削除', { type: 'remove', kind: 'row' }],
        ['列を削除', { type: 'remove', kind: 'col' }],
        ['太字', { type: 'bold' }],
        ['元に戻す', { type: 'undo' }],
        ['やり直す', { type: 'redo' }],
        ['保存', { type: 'save' }],
        ['開き直す', { type: 'open' }],
]

const EDITS = (kind: string): Item[] => [
        ['切り取り', { type: 'cut', kind }],
        ['コピー', { type: 'copy', kind }],
        ['貼り付け', null],
]

const MENUS: Record<string, Item[]> = {
        row: [...EDITS('row'), ['上に 1 行挿入', { type: 'insert', kind: 'row', side: 'before' }], ['下に 1 行挿入', { type: 'insert', kind: 'row', side: 'after' }], ['行を削除', { type: 'remove', kind: 'row' }], ['行をクリア', { type: 'wipe', kind: 'row' }]],
        col: [...EDITS('col'), ['左に 1 列挿入', { type: 'insert', kind: 'col', side: 'before', base: '列' }], ['右に 1 列挿入', { type: 'insert', kind: 'col', side: 'after', base: '列' }], ['列を削除', { type: 'remove', kind: 'col' }], ['列をクリア', { type: 'wipe', kind: 'col' }], ['昇順で並べ替え', { type: 'sort', desc: false }], ['降順で並べ替え', { type: 'sort', desc: true }], ['並べ替えを解除', { type: 'look', by: '', desc: false }]],
        cell: [...EDITS('cell'), ['セルをクリア', { type: 'wipe', kind: 'cell' }]],
}

const GRID = 'linear-gradient(to right, #e5e5e5 1px, transparent 1px), linear-gradient(to bottom, #e5e5e5 1px, transparent 1px)'

const LABEL = 'flex items-center justify-center text-[11px] text-[#5f6368]'

const CELL = 'overflow-hidden whitespace-nowrap border-b border-r border-[#d9d9d9] px-1 leading-[23px]'

const BUTTON = 'h-8 rounded-md border border-[#d9d9d9] bg-white px-3 hover:bg-[#f1f1f1]'

const TABLE = 'border border-[#d9d9d9] px-2 py-1 text-left'

const hold = (e: MouseEvent) => e.preventDefault()

const paste = () => void navigator.clipboard.readText().then((text) => grid.dispatch({ type: 'paste', text }))

const useGridSnap = () => useSyncExternalStore(grid.subscribe, grid.snap)

const Band = () => {
        const snap = useGridSnap()
        return (
                <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                                {CARDS.map(([label, event]) => (
                                        <button key={label} className={BUTTON} onMouseDown={hold} onClick={() => void grid.dispatch(event!)}>
                                                {t(label)}
                                        </button>
                                ))}
                                {FILLS.map((value) => (
                                        <button key={value} title={t('塗り')} className="size-8 rounded-md border border-[#d9d9d9]" style={{ background: value || '#ffffff' }} onMouseDown={hold} onClick={() => void grid.dispatch({ type: 'fill', value })} />
                                ))}
                        </div>
                        <div className="flex flex-wrap gap-1 rounded-lg bg-[#f1f1f1] p-1">
                                {snap.pages.map((page) => (
                                        <button key={page} className={`h-8 rounded-md px-3 ${page === snap.page ? 'bg-white font-medium' : 'text-[#5f6368]'}`} onClick={() => void grid.dispatch({ type: 'page', page })}>
                                                {page}
                                        </button>
                                ))}
                        </div>
                </div>
        )
}

const Popup = ({ kind }: { kind: string }) => (
        <Sheet.Menu kind={kind} className="w-56 rounded-xl border border-[#d9d9d9] bg-white py-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
                {([rows, cols]: number[]) => MENUS[kind === 'head' ? 'col' : kind].map(([label, event]) => (
                        <button key={label} className="flex h-9 w-full items-center px-4 text-left hover:bg-[#f1f1f1]" onClick={() => (event ? void grid.dispatch(event) : paste())}>
                                {t(label).replace('1 行', `${rows} 行`).replace('1 列', `${cols} 列`)}
                        </button>
                ))}
        </Sheet.Menu>
)

const Paper = () => (
        <grid.Grid className="min-h-[240px] flex-1 rounded-xl border border-[#d9d9d9] bg-white" paper="bg-white">
                <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRID, backgroundSize: `${SQUARE}px ${SQUARE}px` }} />
                <Sheet.Letters className={LABEL} />
                <Sheet.Heads className={`${CELL} bg-[#f1f1f1] font-medium text-[#5f6368]`} handle="z-10 w-[5px] cursor-col-resize hover:bg-[#4185f4]" />
                <Sheet.Cells className={`${CELL} bg-white`} />
                <Sheet.Edges className="[&>*]:invisible hover:[&>*]:visible data-[on=true]:[&>*]:visible">{() => <span className="flex size-full cursor-pointer items-center justify-center rounded border border-[#d9d9d9] bg-white text-[#5f6368]">+</span>}</Sheet.Edges>
                <Sheet.Numbers className={`${LABEL} bg-[#f7f7f7]`} />
                <Sheet.Select className="z-10 border-2 border-black" />
                <Sheet.Editor scale={0.8125} className="z-20 bg-white px-1 text-[16px] shadow-[inset_0_0_0_2px_#4185f4] outline-none" />
                {['row', 'col', 'head', 'cell'].map((kind) => (
                        <Popup key={kind} kind={kind} />
                ))}
        </grid.Grid>
)

const Console = () => {
        const snap = useGridSnap()
        const [names = [], ...rows] = snap.result ?? []
        const onKey = (e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && grid.dispatch({ type: 'sql', text: e.currentTarget.value })
        return (
                <div className="flex max-h-[40%] shrink-0 flex-col gap-2 overflow-auto">
                        {snap.note && <div className="text-[#c5221f]">{snap.note}</div>}
                        {snap.result && (
                                <table className="border-collapse font-mono text-[12px]">
                                        <thead>
                                                <tr>
                                                        {names.map((name: string, order: number) => (
                                                                <th key={order} className={`${TABLE} bg-[#f1f1f1]`}>
                                                                        {name}
                                                                </th>
                                                        ))}
                                                </tr>
                                        </thead>
                                        <tbody>
                                                {rows.map((row, line) => (
                                                        <tr key={line}>
                                                                {row.map((value: any, order: number) => (
                                                                        <td key={order} className={TABLE}>
                                                                                {String(value ?? '')}
                                                                        </td>
                                                                ))}
                                                        </tr>
                                                ))}
                                        </tbody>
                                </table>
                        )}
                        <label className="flex h-9 shrink-0 items-center overflow-hidden rounded-md border border-[#d9d9d9] px-3 focus-within:border-[#4185f4]">
                                <input placeholder="select name from sqlite_master" onKeyDown={onKey} className="w-[calc(100%/0.8125)] shrink-0 origin-left scale-[0.8125] bg-transparent font-mono text-[16px] outline-none" />
                        </label>
                </div>
        )
}

const App = () => (
        <div className="mx-auto flex h-dvh max-w-[1280px] flex-col gap-4 p-6 text-[13px] text-[#1f1f21]">
                <Band />
                <Paper />
                <Console />
        </div>
)

createLine(location.host, 'demo', doc, { party: 'db' })

createRoot(document.getElementById('root')!).render(<App />)
