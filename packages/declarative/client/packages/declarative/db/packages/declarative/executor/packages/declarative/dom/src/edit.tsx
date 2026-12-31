import { useLayoutEffect, useRef } from 'react'
import { GUTTER, SQUARE } from '@ai-ax/client-db-share'
import { rectOf } from '@ai-ax/client-db-executor-dom-touch'
import { useGrid } from './cell.tsx'
import { boxOf, labelBox, rangeBox, spanOf } from './box.ts'

type Props = Record<string, any>

const _isTouch = () => matchMedia('(pointer: coarse)').matches

// @MEMO Editor の font-size は利用側で 16px 以上にし、小さく見せるときは scale を渡すこと (16px 未満の input は iOS が focus 時に画面を拡大する。zoom や小さい font-size で縮めない)
// @MEMO 指で触る画面を除き、cell を選んだだけの間も同じ input を見えない状態で置いて focus すること。input が無いと日本語入力の変換を始められない (編集の開始で input を作り直すと変換が切れる)
export const Editor = ({ className, scale = 1 }: Props) => {
        const { snap, dispatch } = useGrid()
        const input = useRef<HTMLInputElement>(null)
        const isLive = !!snap.edit
        const onType = (e: any) => void dispatch({ type: 'type', text: e.currentTarget.value, start: e.currentTarget.selectionStart ?? 0, stop: e.currentTarget.selectionEnd ?? 0 })
        const onStart = (e: any) => void dispatch({ type: 'edit', text: e.currentTarget.value })
        useLayoutEffect(() => (isLive ? input.current?.focus({ preventScroll: true }) : undefined), [isLive])
        useLayoutEffect(() => {
                if (!isLive && document.activeElement === input.current?.closest('[data-part="grid"]')) input.current?.focus({ preventScroll: true })
        })
        if (!snap.at || !snap.cols[snap.at[1]] || (!isLive && _isTouch())) return null
        const [slot, index] = snap.sel ?? [0, snap.at[1]]
        const box = boxOf(snap, slot, index)
        const onMenu = (e: any) => {
                const [x, , , y] = rectOf(e.currentTarget)
                e.preventDefault()
                dispatch({ type: 'menu', kind: slot < 0 ? 'head' : 'cell', slot, index, x, y })
        }
        const fill = snap.styles[`${snap.rows[slot]?.[0]}/${snap.cols[index][0]}/fill`] || undefined
        return <input ref={input} data-part={isLive ? 'editor' : 'idle'} aria-hidden={!isLive} value={snap.edit?.text ?? ''} onChange={isLive ? onType : onStart} onSelect={isLive ? onType : undefined} onContextMenu={isLive ? undefined : onMenu} onBlur={() => void (isLive && dispatch({ type: 'commit', dx: 0, dy: 0 }))} className={className} style={{ ...box, width: box.width / scale, height: SQUARE / scale, transform: `scale(${scale})`, transformOrigin: 'top left', background: fill, ...(isLive && snap.sel ? {} : { opacity: 0, pointerEvents: 'none' }) }} />
}

// @MEMO Edges は table の下と右に、行と列を追加する button を置く。列幅の handle と同じく常に描画して data-on を付け、hover した時と data-on の時だけ見せるのは利用側の class で決める。button の外側の click は選択を外すだけにすること
// @MEMO 追加は選択だけを送り、値を確定するまで行も列も作らない。指で触る画面は hover も選択の取り消しも検知できないので、見えている範囲の中央に常に出し、押した時に行や列を作る
export const Edges = ({ className, children }: Props) => {
        const { snap, dispatch } = useGrid()
        const { cols, lefts, left, wide, sel, more } = snap
        const [tall, side, end, isTouch] = [Math.min(snap.rows.length, snap.tall), cols.length, lefts[cols.length] - left, _isTouch()]
        const isShown = side > 0 && snap.shown === snap.page
        const right = (slot: number, height: number) => ({ ...labelBox(end + GUTTER, slot + 2, wide - end), height: height * SQUARE })
        const edge = (kind: string, slot: number, index: number, isOn: boolean, box: Props) => (
                <div key={`${kind}/${slot}/${index}`} data-part="edge" data-on={isOn || isTouch} className={className} style={box}>
                        <div data-part="more" data-kind={kind} style={{ position: 'absolute', left: kind === 'row' ? (box.width - SQUARE) / 2 : 0, top: kind === 'row' ? 0 : (box.height - SQUARE) / 2, width: SQUARE, height: SQUARE }} onClick={() => void dispatch(isTouch ? { type: 'add', kind, base: snap.base } : { type: 'pick', slot, index })}>
                                {children(kind)}
                        </div>
                </div>
        )
        const rows = isTouch ? [edge('row', tall, 0, true, rangeBox(snap, [tall, 0, snap.tall - 1, side - 1]))] : spanOf(snap, left, wide).map((index) => edge('row', tall, index, sel?.[0] === tall - 1 && sel[1] === index, rangeBox(snap, [tall, index, snap.tall - 1, index])))
        const over = isTouch ? [edge('col', -1, side, true, right(-1, tall + 1))] : Array.from({ length: tall + 1 }, (_, at) => edge('col', at - 1, side, sel?.[1] === side - 1 && sel[0] === at - 1, right(at - 1, 1)))
        return [isShown && !more.row && tall < snap.tall && rows, isShown && !more.col && end < wide && over]
}
