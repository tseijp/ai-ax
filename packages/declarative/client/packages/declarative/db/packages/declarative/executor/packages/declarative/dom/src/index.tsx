import { useEffect, useMemo, useRef } from 'react'
import { dropEvent } from '@ai-ax/share'
import { GUTTER, SQUARE } from '@ai-ax/client-db-share'
import { colAt, labelBox, letterOf } from '@ai-ax/client-db-executor-share'
import { Scope, useGrid } from './cell.tsx'
import { aim } from './rich.tsx'
import type { KeyboardEvent, ReactNode } from 'react'
import type { Dispatch, Snap } from '@ai-ax/client-db-share'

export { Cells, Editor, Heads, Select, useGrid } from './cell.tsx'

export { Rich, Text, Tool, format } from './rich.tsx'

export type { Field, Spot } from './cell.tsx'

export interface ViewProps {
        snap: Snap
        dispatch: Dispatch
        className?: string
        paper?: string
        children?: ReactNode
}

type Props = Record<string, any>

export const View = ({ snap, dispatch, className, paper, children }: ViewProps) => {
        const root = useRef<HTMLDivElement>(null)
        const turn = useRef([0, 0])
        const drop = useMemo(
                () =>
                        dropEvent(() => {
                                const file = drop.event?.type === 'drop' ? drop.event.dataTransfer?.files?.[0] : null
                                if (file) void file.text().then((text: string) => dispatch({ type: 'file', name: file.name, text }))
                        }),
                [],
        )
        const onKey = (e: KeyboardEvent) => dispatch({ type: 'key', key: e.key, shift: e.shiftKey, meta: e.metaKey || e.ctrlKey, composing: e.nativeEvent.isComposing }) && e.preventDefault()
        const onPaste = (e: any) => !e.target.closest('input, textarea') && dispatch({ type: 'paste', text: e.clipboardData.getData('text/plain') }) && e.preventDefault()
        const onWheel = (e: WheelEvent) => {
                e.preventDefault()
                turn.current = [turn.current[0] + e.deltaX + (e.shiftKey ? e.deltaY : 0), turn.current[1] + (e.shiftKey ? 0 : e.deltaY)]
                if (Math.max(Math.abs(turn.current[0]), Math.abs(turn.current[1])) < SQUARE * 3) return
                dispatch({ type: 'wheel', dx: turn.current[0], dy: turn.current[1] })
                turn.current = [0, 0]
        }
        const fit = () => void dispatch({ type: 'fit', wide: root.current!.clientWidth / SQUARE - GUTTER, tall: root.current!.clientHeight / SQUARE - 2 })
        useEffect(() => (drop.ref(root.current), () => drop.ref(null)), [])
        useEffect(() => void (snap.edit || root.current?.focus({ preventScroll: true })), [!snap.edit])
        useEffect(() => {
                const box = new ResizeObserver(fit)
                box.observe(root.current!)
                root.current!.addEventListener('wheel', onWheel, { passive: false })
                return () => (box.disconnect(), root.current?.removeEventListener('wheel', onWheel))
        }, [])
        return (
                <div ref={root} tabIndex={0} data-part="grid" onPointerDownCapture={() => aim((name, value) => void dispatch({ type: 'mark', name, value }))} onKeyDown={onKey} onPaste={onPaste} className={className} style={{ overflow: 'hidden', outline: 'none' }}>
                        <div data-part="paper" className={paper} style={{ position: 'relative', userSelect: 'none', width: (snap.wide + GUTTER) * SQUARE, height: (snap.tall + 2) * SQUARE }}>
                                <Scope.Provider value={{ snap, dispatch }}>{children}</Scope.Provider>
                        </div>
                </div>
        )
}

export const Letters = ({ className }: Props) => {
        const { snap, dispatch } = useGrid()
        const context = (at: number) => (e: any) => (e.preventDefault(), void dispatch({ type: 'menu', kind: 'col', slot: -1, index: colAt(snap, snap.left + at), x: e.clientX, y: e.clientY }))
        return (
                <>
                        {Array.from({ length: snap.wide }, (_, at) => (
                                <div key={at} data-part="letter" className={className} style={labelBox(GUTTER + at, 0, 1)} onContextMenu={context(at)}>
                                        {letterOf(snap.left + at)}
                                </div>
                        ))}
                </>
        )
}

export const Numbers = ({ className }: Props) => {
        const { snap, dispatch } = useGrid()
        const context = (slot: number) => (e: any) => (e.preventDefault(), void (slot >= 0 && dispatch({ type: 'menu', kind: 'row', slot, index: -1, x: e.clientX, y: e.clientY })))
        return (
                <>
                        {Array.from({ length: snap.tall + 2 }, (_, at) => (
                                <div key={at} data-part="number" className={className} style={{ ...labelBox(0, at, GUTTER), zIndex: 2 }} onContextMenu={context(at - 2)}>
                                        {at < 2 ? '' : snap.rows[at - 2]?.[0]}
                                </div>
                        ))}
                </>
        )
}

export const Menu = ({ kind, className, children }: Props) => {
        const { snap, dispatch } = useGrid()
        const isOpen = snap.menu?.kind === kind
        const close = () => void dispatch({ type: 'close' })
        useEffect(() => (isOpen ? (window.addEventListener('pointerdown', close), () => window.removeEventListener('pointerdown', close)) : undefined), [isOpen])
        if (!isOpen) return null
        return (
                <div data-part="menu" data-kind={kind} className={className} style={{ position: 'fixed', left: snap.menu!.x, top: snap.menu!.y, zIndex: 50 }} onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
                        {children}
                </div>
        )
}
