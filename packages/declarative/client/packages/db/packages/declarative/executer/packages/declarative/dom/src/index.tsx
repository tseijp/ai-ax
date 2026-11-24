import { useEffect, useMemo, useRef } from 'react'
import { dropEvent } from '@ai-ax/share'
import { GUTTER, PAPER, ROWS, SQUARE } from '@ai-ax/client-db-share'
import { leftsOf, letterOf } from '@ai-ax/client-db-executer-share'
import { Cell, Editor, Head } from './cell.tsx'
import type { CSSProperties, KeyboardEvent, WheelEvent } from 'react'
import type { Dispatch, Snap } from '@ai-ax/client-db-share'
import type { Look } from './cell.tsx'

export interface ViewProps extends Partial<Look> {
        snap: Snap
        dispatch: Dispatch
        className?: string
}

const _LOOK: Look = { label: '', head: '', cell: '', select: '', editor: '', handle: '', mark: '', asset: '' }

export const View = ({ snap, dispatch, className, ...rest }: ViewProps) => {
        const look: Look = { ..._LOOK, ...rest }
        const root = useRef<HTMLDivElement>(null)
        const turn = useRef(0)
        const lefts = leftsOf(snap.cols.map(([, width]) => width))
        const total = Math.max(PAPER, lefts[lefts.length - 1])
        const box = (slot: number, index: number): CSSProperties => ({ left: (GUTTER + lefts[index]) * SQUARE, top: (slot + 2) * SQUARE, width: (snap.cols[index]?.[1] ?? 0) * SQUARE, height: SQUARE })
        const label = (left: number, top: number, width: number): CSSProperties => ({ position: 'absolute', left: left * SQUARE, top: top * SQUARE, width: width * SQUARE, height: SQUARE })
        const drop = useMemo(
                () =>
                        dropEvent(() => {
                                const file = drop.event?.type === 'drop' ? drop.event.dataTransfer?.files?.[0] : null
                                if (file) void file.text().then((text: string) => dispatch({ type: 'file', name: file.name, text }))
                        }),
                [],
        )
        const onKey = (e: KeyboardEvent) => dispatch({ type: 'key', key: e.key, shift: e.shiftKey, meta: e.metaKey || e.ctrlKey, composing: e.nativeEvent.isComposing }) && e.preventDefault()
        const onWheel = (e: WheelEvent) => {
                turn.current += e.deltaY
                if (Math.abs(turn.current) < SQUARE * 3) return
                dispatch({ type: 'wheel', dy: turn.current })
                turn.current = 0
        }
        useEffect(() => (drop.ref(root.current), () => drop.ref(null)), [])
        useEffect(() => void (snap.edit || root.current?.focus({ preventScroll: true })), [!snap.edit])
        return (
                <div ref={root} tabIndex={0} data-part="grid" onKeyDown={onKey} onWheel={onWheel} className={className} style={{ overflowX: 'auto', outline: 'none' }}>
                        <div data-part="paper" style={{ position: 'relative', userSelect: 'none', width: (total + GUTTER) * SQUARE, height: (ROWS + 2) * SQUARE }}>
                                {Array.from({ length: total }, (_, index) => (
                                        <div key={index} data-part="letter" className={look.label} style={label(GUTTER + index, 0, 1)}>
                                                {letterOf(index)}
                                        </div>
                                ))}
                                {Array.from({ length: ROWS }, (_, slot) => (
                                        <div key={slot} data-part="number" className={look.label} style={label(0, slot + 2, GUTTER)}>
                                                {snap.rows[slot]?.[0]}
                                        </div>
                                ))}
                                {snap.cols.map(([name, width, kind], index) => (
                                        <Head key={name} name={name} width={width} kind={kind} slot={-1} index={index} box={box(-1, index)} look={look} dispatch={dispatch} />
                                ))}
                                {snap.rows.map((row, slot) => snap.cols.map(([col, , kind], index) => <Cell key={`${row[0]}/${col}`} text={row[index + 1] ?? ''} marks={snap.marks[`${row[0]}/${col}`]} fill={snap.styles[`${row[0]}/${col}/fill`]} kind={kind} slot={slot} index={index} box={box(slot, index)} look={look} dispatch={dispatch} />))}
                                {snap.sel && <div data-part="select" className={look.select} style={{ ...box(snap.sel[0], snap.sel[1]), position: 'absolute', pointerEvents: 'none' }} />}
                                {snap.sel && snap.edit && <Editor edit={snap.edit} box={box(snap.sel[0], snap.sel[1])} look={look} dispatch={dispatch} />}
                        </div>
                </div>
        )
}
