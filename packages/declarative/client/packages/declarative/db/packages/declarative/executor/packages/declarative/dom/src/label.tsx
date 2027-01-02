import { GUTTER } from '@ai-ax/client-db-share'
import { rectOf } from '@ai-ax/client-db-executor-dom-touch'
import { useGrid } from './cell.tsx'
import { colAt, labelBox, letterOf } from './box.ts'

type Props = Record<string, any>

export const Letters = ({ className }: Props) => {
        const { snap, dispatch } = useGrid()
        const tap = (at: number) => (e: any) => void dispatch({ type: 'whole', kind: 'col', index: colAt(snap, snap.left + at), reach: e.shiftKey })
        const context = (at: number) => (e: any) => (e.preventDefault(), void dispatch({ type: 'menu', kind: 'col', slot: -1, index: colAt(snap, snap.left + at), x: e.clientX, y: e.clientY }))
        return (
                <>
                        {Array.from({ length: snap.wide }, (_, at) => (
                                <div key={at} data-part="letter" className={className} style={labelBox(GUTTER + at, 0, 1)} onClick={tap(at)} onContextMenu={context(at)}>
                                        {letterOf(snap.left + at)}
                                </div>
                        ))}
                </>
        )
}

export const Numbers = ({ className }: Props) => {
        const { snap, dispatch, touch } = useGrid()
        const tap = (slot: number) => (e: any) => void dispatch(e.shiftKey ? { type: 'whole', kind: 'row', slot, reach: true } : { type: 'tap', kind: 'row', slot, index: -1, box: rectOf(e.currentTarget), moved: touch.current?.[2] ?? 0 })
        const context = (slot: number) => (e: any) => (e.preventDefault(), void (slot >= 0 && dispatch({ type: 'menu', kind: 'row', slot, index: -1, x: e.clientX, y: e.clientY })))
        // @MEMO 行番号の上の指の drag は table に渡さず、画面全体の scroll に使うこと (table が画面を覆うと、他に画面を scroll できる場所が無い)
        // @MEMO 編集欄が覆っている行の番号は出さないこと (編集中の 1 行が下の行の高さまで使っている間、覆われた行は見えない)
        const isUnder = (slot: number) => !!snap.edit && !!snap.sel && slot > snap.sel[0] && slot < snap.sel[0] + (snap.edit.tall ?? 1)
        return (
                <>
                        {Array.from({ length: snap.tall + 2 }, (_, at) => (
                                <div key={at} data-part="number" className={className} style={{ ...labelBox(0, at, GUTTER), zIndex: 2, touchAction: 'auto' }} onClick={tap(at - 2)} onContextMenu={context(at - 2)}>
                                        {at < 2 || isUnder(at - 2) ? '' : snap.rows[at - 2]?.[0]}
                                </div>
                        ))}
                </>
        )
}
