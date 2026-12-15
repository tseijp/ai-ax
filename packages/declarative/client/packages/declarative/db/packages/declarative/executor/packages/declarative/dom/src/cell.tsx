import { createContext, useContext, useMemo } from 'react'
import { dragEvent } from '@ai-ax/share'
import { SQUARE, heldAt, spanOf, textAt } from '@ai-ax/client-db-share'
import { rectOf } from '@ai-ax/client-db-executor-dom-touch'
import { boxOf } from '@ai-ax/client-db-executor-share'
import { Text } from './rich.tsx'
import type { ReactNode } from 'react'
import type { Dispatch, Snap } from '@ai-ax/client-db-share'

export interface Field {
        name: string
        label: string
        width: number
        kind: string
        index: number
}

export interface Spot extends Field {
        row: number
        slot: number
        text: string
        marks: any[][]
        fill: string
        isPicked: boolean
}

type Props = Record<string, any>

export const Scope = createContext<{ snap: Snap; dispatch: Dispatch; touch: { current: number[] | null } }>({ snap: {} as Snap, dispatch: () => false, touch: { current: null } })

export const useGrid = () => useContext(Scope)

const _fieldOf = (snap: Snap, index: number): Field => ({ name: snap.cols[index][0], label: snap.styles[`0/${snap.cols[index][0]}/label`] ?? snap.cols[index][0], width: snap.cols[index][1], kind: snap.cols[index][2], index })

const _spotOf = (snap: Snap, slot: number, index: number): Spot => {
        const field = _fieldOf(snap, index)
        const row: number = snap.rows[slot][0]
        return { ...field, row, slot, text: textAt(snap, slot, field.name), marks: heldAt(snap, { type: 'cell', row, col: field.name })?.marks ?? snap.marks[`${row}/${field.name}`] ?? [], fill: snap.styles[`${row}/${field.name}/fill`] ?? '', isPicked: snap.sel?.[0] === slot && snap.sel?.[1] === index }
}

const _events = ({ dispatch, touch }: { dispatch: Dispatch; touch: { current: number[] | null } }, kind: string, slot: number, index: number, isPicked = false) => ({
        onPointerDown: (e: any) => void (e.button === 0 && e.pointerType !== 'touch' && dispatch({ type: 'pick', slot, index })),
        onClick: () => void (touch.current?.[2] === 0 && dispatch(isPicked ? { type: 'edit' } : { type: 'pick', slot, index })),
        onDoubleClick: () => void dispatch({ type: 'edit' }),
        onContextMenu: (e: any) => (e.preventDefault(), void dispatch({ type: 'menu', kind, slot, index, x: e.clientX, y: e.clientY })),
})

// @MEMO table head の click で pick を送らないこと。head を選択すると装飾 toolbar が head に出る。click は tap として送り、popup にするかは compiler (parse) が決める
const _heads = ({ dispatch, touch }: { dispatch: Dispatch; touch: { current: number[] | null } }, index: number) => ({
        onClick: (e: any) => void dispatch({ type: 'tap', kind: 'head', slot: -1, index, box: rectOf(e.currentTarget), moved: touch.current?.[2] ?? 0 }),
        onDoubleClick: () => void dispatch({ type: 'edit' }),
        onContextMenu: (e: any) => (e.preventDefault(), void dispatch({ type: 'menu', kind: 'head', slot: -1, index, x: e.clientX, y: e.clientY })),
})

// @MEMO handle は列の境界の左右 half px (最大 12px、隣り合う列の幅の 1/4 まで) を掴める範囲にする。1/4 を超えて広げないこと (列を 1 マスまで狭めたとき、head の click で popup を開ける場所が無くなる)。head は overflow を切るので、handle は head の中ではなく隣に置く
const _Handle = ({ index, width, at, half, tall, isOn, className }: { index: number; width: number; at: number; half: number; tall: number; isOn: boolean; className?: string }) => {
        const { dispatch } = useGrid()
        const drag = useMemo(
                () =>
                        dragEvent(() => {
                                if (drag.isDragging) dispatch({ type: 'drag', index, width: width + Math.round(drag.movement[0] / SQUARE) })
                                if (drag.isDragEnd) dispatch({ type: 'resize', index })
                        }),
                [index, width],
        )
        return (
                <div ref={drag.ref} data-part="handle" data-on={isOn} className={className} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', left: at - half, top: SQUARE, width: half * 2, height: isOn ? tall : SQUARE, zIndex: 3, display: 'flex', justifyContent: 'center', cursor: 'col-resize', touchAction: 'none' }}>
                        <span style={{ height: '100%' }} />
                </div>
        )
}

export const Heads = ({ className, handle, children }: Props & { children?: (field: Field) => ReactNode }) => {
        const grid = useGrid()
        const { snap } = grid
        return (
                <>
                        {spanOf(snap, snap.left, snap.wide).map((index) => {
                                const [box, next] = [boxOf(snap, -1, index), snap.cols[index + 1] ? boxOf(snap, -1, index + 1).width : SQUARE * 2]
                                return [
                                        <div key={snap.cols[index][0]} data-part="head" data-kind={snap.cols[index][2]} className={className} style={box} {..._heads(grid, index)}>
                                                {children ? children(_fieldOf(snap, index)) : _fieldOf(snap, index).label}
                                        </div>,
                                        <_Handle key={`handle:${snap.cols[index][0]}`} index={index} width={snap.cols[index][1]} at={box.left + box.width} half={Math.min(12, box.width / 4, next / 4)} tall={(snap.tall + 1) * SQUARE} isOn={snap.drag?.[0] === index} className={handle} />,
                                ]
                        })}
                </>
        )
}

export const Cells = ({ className, mark, children }: Props & { children?: (spot: Spot) => ReactNode }) => {
        const grid = useGrid()
        const { snap } = grid
        const span = spanOf(snap, snap.left, snap.wide)
        const cell = (spot: Spot) => (
                <div key={`${spot.row}/${spot.name}`} data-part="cell" data-kind={spot.kind} data-picked={spot.isPicked} className={className} style={{ ...boxOf(snap, spot.slot, spot.index), background: spot.fill || undefined, textAlign: (snap.styles[`${spot.row}/${spot.name}/align`] as any) || undefined }} {..._events(grid, 'cell', spot.slot, spot.index, spot.isPicked)}>
                        {children?.(spot) ?? <Text text={spot.text} marks={spot.marks} className={mark} />}
                </div>
        )
        return <>{snap.rows.slice(0, snap.tall).map((_, slot) => span.map((index) => cell(_spotOf(snap, slot, index))))}</>
}

export const Select = ({ className, children }: Props) => {
        const { snap } = useGrid()
        const isSeen = !!snap.sel && !!snap.cols[snap.sel[1]] && snap.sel[0] < snap.tall
        if (!isSeen) return null
        return (
                <div data-part="select" className={className} style={{ ...boxOf(snap, snap.sel![0], snap.sel![1]), pointerEvents: 'none' }}>
                        {typeof children === 'function' ? children({ slot: snap.sel![0], index: snap.sel![1] }) : children}
                </div>
        )
}

// @MEMO Editor の font-size は利用側で 16px 以上にし、小さく見せるときは scale を渡すこと (16px 未満の input は iOS が focus 時に画面を拡大する。zoom や小さい font-size で縮めない)
export const Editor = ({ className, scale = 1 }: Props) => {
        const { snap, dispatch } = useGrid()
        const onType = (e: any) => void dispatch({ type: 'type', text: e.currentTarget.value, start: e.currentTarget.selectionStart ?? 0, stop: e.currentTarget.selectionEnd ?? 0 })
        if (!snap.sel || !snap.edit || !snap.cols[snap.sel[1]]) return null
        return <input autoFocus data-part="editor" value={snap.edit.text} onChange={onType} onSelect={onType} onBlur={() => void dispatch({ type: 'commit', dx: 0, dy: 0 })} className={className} style={{ ...boxOf(snap, snap.sel[0], snap.sel[1]), width: boxOf(snap, snap.sel[0], snap.sel[1]).width / scale, height: SQUARE / scale, transform: `scale(${scale})`, transformOrigin: 'top left', background: snap.styles[`${snap.rows[snap.sel[0]]?.[0]}/${snap.cols[snap.sel[1]][0]}/fill`] || undefined }} />
}
