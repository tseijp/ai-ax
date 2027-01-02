import { useEffect, useMemo, useRef, useState } from 'react'
import { dropEvent } from '@ai-ax/client-share'
import { GUTTER, SQUARE } from '@ai-ax/client-db-share'
import { createRoll, givenOf, pressed, readText } from '@ai-ax/client-db-executor-dom-touch'
import { grownOf, labelBox, spotAt, tallOf } from './box.ts'
import { Scope } from './cell.tsx'
import { isTouch } from './edit.tsx'
import { aim, linked } from './text.tsx'
import type { KeyboardEvent, ReactNode } from 'react'
import type { Dispatch, Snap } from '@ai-ax/client-db-share'

export { clipped } from '@ai-ax/client-db-executor-dom-touch'

export { textAt } from './box.ts'

export { Cells, Heads, Select, useGrid } from './cell.tsx'

export { Edges, Editor } from './edit.tsx'

export { Letters, Numbers } from './label.tsx'

export { Menu } from './menu.tsx'

export { Rich } from './rich.tsx'

export { Text, Tool, format } from './text.tsx'

export type { Field, Spot } from './cell.tsx'

export interface ViewProps {
        snap: Snap
        dispatch: Dispatch
        className?: string
        paper?: string
        children?: ReactNode
}

export const View = ({ snap, dispatch, className, paper, children }: ViewProps) => {
        const [isKeyed, setKeyed] = useState(false)
        const root = useRef<HTMLDivElement>(null)
        const roll = useMemo(createRoll, [])
        const touch = useRef<number[] | null>(null)
        const grip = useRef<{ spot: number[]; kind?: string; isMoved?: boolean } | null>(null)
        const take = async (e: any) => {
                const file = e?.type === 'drop' && e.dataTransfer?.files?.[0]
                if (file) dispatch({ type: 'file', name: file.name.normalize('NFC'), text: await readText(file) })
        }
        const drop = useMemo(() => dropEvent(() => void take(drop.event)), [])
        const mark = (name: string, given?: string) => {
                const held = snap.marks[`${snap.at?.[4]}/${snap.at?.[3]}`]?.find((it: any[]) => it[2] === name)
                const value = linked(name, given, held?.[3])
                if (value !== null) dispatch({ type: 'mark', name, value })
        }
        const onKey = (e: KeyboardEvent) => {
                const press = pressed(e)
                if (press.meta && !press.shift && press.key === 'k') return (e.preventDefault(), mark('link'))
                const isMoved = !press.composing && (e.key === 'Enter' || e.key === 'Tab' || (!snap.edit && /^(Arrow|Page|Home|End)/.test(e.key)))
                if (isMoved) setKeyed(true)
                if (dispatch({ type: 'key', ...press, soft: isTouch() })) e.preventDefault()
        }
        const onPaste = (e: any) => {
                const isTyped = !!e.target.closest(':is(input, textarea):not([data-part="idle"])')
                if (!isTyped && dispatch({ type: 'paste', ...givenOf(e) })) e.preventDefault()
        }
        // @MEMO 編集欄の上の wheel と指の drag は table に渡さないこと (長い文字列を scroll しようとして table が動くと、編集が確定して閉じる)。行番号の上の指の drag も渡さない
        const onWheel = (e: WheelEvent) => {
                if ((e.target as Element).closest('[data-part="editor"]')) return
                e.preventDefault()
                const event = roll.turn(e.deltaX, e.deltaY, e.shiftKey)
                if (event) dispatch(event)
        }
        const press = (e: any) => void dispatch({ type: 'press', isCell: !!e.target.closest('[data-part="cell"], [data-part="editor"], [data-part="number"], [data-part="letter"], [data-part="head"], [data-part="more"]') })
        const onDown = (e: any) => {
                setKeyed(false)
                const isMoving = roll.start(e.timeStamp)
                touch.current = e.pointerType === 'touch' && !e.target.closest('[data-part="editor"], [data-part="number"]') ? [e.clientX, e.clientY, Number(isMoving)] : null
                const part = e.target.closest('[data-part="cell"], [data-part="number"], [data-part="letter"]')?.dataset.part
                const isHeld = e.pointerType !== 'touch' && e.button === 0 && part
                grip.current = isHeld ? { spot: spotAt(snap, root.current!, e), kind: ({ number: 'row', letter: 'col' } as any)[part] } : null
                if (!touch.current) press(e)
        }
        const onReach = (e: any) => {
                const [{ spot, kind, isMoved }, [slot, index, over, down]] = [grip.current!, spotAt(snap, root.current!, e)]
                const [dx, dy] = [kind === 'row' ? 0 : over, kind === 'col' ? 0 : down]
                const isSame = (kind === 'col' || slot === spot[0]) && (kind === 'row' || index === spot[1])
                if (e.buttons !== 1 || (isSame && !dx && !dy)) return
                if (kind && !isMoved) dispatch({ type: 'whole', kind, slot: spot[0], index: spot[1] })
                grip.current = { spot: [slot, index], kind, isMoved: true }
                root.current!.setPointerCapture(e.pointerId)
                if (dx || dy) return dispatch({ type: 'move', dx, dy, reach: true })
                dispatch(kind ? { type: 'whole', kind, slot, index, reach: true } : { type: 'pick', slot, index, reach: true })
        }
        const onMove = (e: any) => {
                if (grip.current) return onReach(e)
                const [next, event] = touch.current && e.pointerType === 'touch' ? roll.move(touch.current, e.clientX, e.clientY, e.timeStamp) : [null, null]
                if (!next || !event) return
                touch.current = next
                dispatch(event)
        }
        const coast = (now: number) => {
                const event = root.current && roll.next(now)
                if (!event) return
                if ((event.dx || event.dy) && !dispatch(event)) roll.start(now)
                requestAnimationFrame(coast)
        }
        const fit = () => void dispatch({ type: 'fit', wide: root.current!.clientWidth / SQUARE - GUTTER, tall: tallOf(root.current!) / SQUARE - 2 })
        useEffect(() => (drop.ref(root.current), () => drop.ref(null)), [])
        const onFocus = (e: any) => void (e.target === root.current && root.current?.querySelector<HTMLElement>('[data-part="idle"]')?.focus({ preventScroll: true }))
        useEffect(() => void (snap.edit || root.current?.focus({ preventScroll: true })), [!snap.edit])
        useEffect(() => void (document.activeElement === document.body && root.current?.focus({ preventScroll: true })), [!snap.sel, !snap.menu])
        useEffect(() => {
                const [box, end] = [new ResizeObserver(fit), new AbortController()]
                const leave = (e: MouseEvent) => void (e.defaultPrevented || e.composedPath().includes(root.current!) || dispatch({ type: 'leave' }))
                box.observe(root.current!)
                for (const it of [visualViewport, window] as (EventTarget | null)[]) for (const name of ['resize', 'scroll']) it?.addEventListener(name, fit, { capture: true, signal: end.signal })
                addEventListener('mousedown', leave, { signal: end.signal })
                root.current!.addEventListener('wheel', onWheel, { passive: false, signal: end.signal })
                return () => (box.disconnect(), end.abort())
        }, [])
        return (
                <div ref={root} tabIndex={0} data-part="grid" onPointerDownCapture={() => aim(mark)} onPointerDown={onDown} onClick={(e) => void (touch.current?.[2] === 0 && press(e))} onPointerMove={onMove} onPointerUp={() => void (touch.current?.[2] && requestAnimationFrame(coast))} onKeyDown={onKey} onFocus={onFocus} onPaste={onPaste} className={className} style={{ overflow: 'clip', outline: 'none' }}>
                        <div data-part="paper" className={paper} style={{ position: 'relative', userSelect: 'none', width: (snap.wide + GUTTER) * SQUARE, height: (snap.tall + 2) * SQUARE }}>
                                <div style={{ ...labelBox(GUTTER, 0, snap.wide + 1), height: (snap.tall + 3) * SQUARE }} />
                                <Scope.Provider value={{ snap: grownOf(snap), dispatch, touch, isKeyed: isKeyed && !snap.edit }}>{children}</Scope.Provider>
                        </div>
                </div>
        )
}
