import { useLayoutEffect, useRef } from 'react'
import { GUTTER, SQUARE } from '@ai-ax/client-db-share'
import { rectOf } from '@ai-ax/client-db-executor-dom-touch'
import { useGrid } from './cell.tsx'
import { boxOf, labelBox, rangeBox, spanOf } from './box.ts'

type Props = Record<string, any>

export const isTouch = () => matchMedia('(pointer: coarse)').matches

// @MEMO 編集中の文字列に必要な幅と高さは、同じ class の見えない要素を browser に折り返させて cell の数で読み取り、size として送ること (文字の幅は browser にしか分からない)。何 cell にして table をどこまで scroll するかは compiler が決める
const _Need = ({ text, own, unit, className }: Props) => {
        const { snap, dispatch } = useGrid()
        const root = useRef<HTMLDivElement>(null)
        useLayoutEffect(() => {
                const { width, height } = root.current!.getBoundingClientRect()
                dispatch({ type: 'size', wide: Math.max(own, Math.ceil(width / unit)), tall: Math.round(height / unit) })
        }, [text, own, unit, snap.wide, snap.tall])
        return (
                <div ref={root} aria-hidden className={className} style={{ position: 'absolute', left: 0, top: 0, visibility: 'hidden', pointerEvents: 'none', width: 'max-content', maxWidth: snap.wide * unit, lineHeight: `${unit}px`, whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}>
                        {text}&#8203;
                </div>
        )
}

// @MEMO Editor の font-size は利用側で 16px 以上にし、小さく見せるときは scale を渡すこと (16px 未満の textarea は iOS が focus 時に画面を拡大する。zoom や小さい font-size で縮めない)
// @MEMO 指で触る画面を除き、cell を選んだだけの間も同じ textarea を見えない状態で置いて focus すること。textarea が無いと日本語入力の変換を始められない (編集の開始で textarea を作り直すと変換が切れる)
// @MEMO 編集欄の上の指の drag は browser に渡し (touch-action: auto)、編集欄の中の scroll に使うこと
// @MEMO input にしないこと。input は値から改行を取り除くので、cursor を動かしただけで複数行の cell が 1 行に変わる。1 行の高さは cell と同じにし、利用側の class で上下に border や padding を付けないこと (行が cell からずれる)
export const Editor = ({ className, scale = 1 }: Props) => {
        const { snap, dispatch } = useGrid()
        const input = useRef<HTMLTextAreaElement>(null)
        const typed = useRef('')
        const isLive = !!snap.edit
        // @MEMO cursor の位置は type ではなく select で送ること。select は文字列を変えない (key の処理で compiler が文字列を変えた直後の select は、画面の古い文字列を持っている)
        const told = (type: string) => (e: any) => void dispatch({ type, text: (typed.current = e.currentTarget.value), start: e.currentTarget.selectionStart ?? 0, stop: e.currentTarget.selectionEnd ?? 0 })
        const onStart = (e: any) => void dispatch({ type: 'edit', text: (typed.current = e.currentTarget.value) })
        // @MEMO 指で触る画面では、編集の開始の focus で preventScroll を付けないこと。付けると、画面に出る keyboard の下に編集欄が残る (browser が編集欄の見える位置まで画面を動かさない)
        useLayoutEffect(() => (isLive ? input.current?.focus({ preventScroll: !isTouch() }) : undefined), [isLive])
        // @MEMO cursor を compiler の位置に合わせるのは、compiler が文字列を変えた時 (編集の開始、改行の挿入) だけにすること。browser が入力した文字列で合わせると、変換中の日本語入力が確定する
        useLayoutEffect(() => void (snap.edit && snap.edit.text !== typed.current && input.current?.setSelectionRange(snap.edit.start, snap.edit.stop)), [snap.edit?.text])
        // @MEMO 編集欄の高さが変わった時、cursor が末尾にあれば末尾の行まで編集欄の中を scroll すること (keyboard が出て高さが減ると、cursor のある末尾の行が編集欄の外に残る)
        useLayoutEffect(() => void (input.current?.selectionEnd === input.current?.value.length && input.current?.scrollTo(0, input.current.scrollHeight)), [snap.edit?.tall])
        useLayoutEffect(() => {
                if (!isLive && document.activeElement === input.current?.closest('[data-part="grid"]')) input.current?.focus({ preventScroll: true })
        })
        if (!snap.at || !snap.cols[snap.at[1]] || (!isLive && isTouch())) return null
        const [slot, index] = snap.sel ?? [0, snap.at[1]]
        const box = boxOf(snap, slot, index)
        const onMenu = (e: any) => {
                const [x, , , y] = rectOf(e.currentTarget)
                e.preventDefault()
                dispatch({ type: 'menu', kind: slot < 0 ? 'head' : 'cell', slot, index, x, y })
        }
        const fill = snap.styles[`${snap.rows[slot]?.[0]}/${snap.cols[index][0]}/fill`] || undefined
        const [unit, own] = [SQUARE / scale, box.width / SQUARE]
        const [wide, tall] = [snap.edit?.wide ?? own, snap.edit?.tall ?? 1]
        return (
                <>
                        <textarea ref={input} data-part={isLive ? 'editor' : 'idle'} aria-hidden={!isLive} value={snap.edit?.text ?? ''} onChange={isLive ? told('type') : onStart} onSelect={isLive ? told('select') : undefined} onContextMenu={isLive ? undefined : onMenu} onBlur={() => void (isLive && dispatch({ type: 'commit', dx: 0, dy: 0 }))} className={className} style={{ ...box, width: wide * unit, height: tall * unit, lineHeight: `${unit}px`, resize: 'none', touchAction: 'auto', overflowX: 'hidden', overflowY: tall < snap.tall ? 'hidden' : 'auto', transform: `scale(${scale})`, transformOrigin: 'top left', background: fill, ...(isLive && snap.sel ? {} : { opacity: 0, pointerEvents: 'none' }) }} />
                        {isLive && <_Need text={snap.edit!.text} own={own} unit={unit} className={className} />}
                </>
        )
}

// @MEMO Edges は table の下と右に、行と列を追加する button を置く。列幅の handle と同じく常に描画して data-on を付け、hover した時と data-on の時だけ見せるのは利用側の class で決める。button の外側の click は選択を外すだけにすること
// @MEMO 追加は選択だけを送り、値を確定するまで行も列も作らない。指で触る画面は hover が無いので、見えている範囲の中央に常に出す (位置は、描いた後の行や列の cell を tap して選ぶ)
export const Edges = ({ className, children }: Props) => {
        const { snap, dispatch } = useGrid()
        const { cols, lefts, left, wide, sel, more } = snap
        const [tall, side, end, isCoarse] = [Math.min(snap.rows.length, snap.tall), cols.length, lefts[cols.length] - left, isTouch()]
        const isShown = side > 0 && snap.shown === snap.page
        const right = (slot: number, height: number) => ({ ...labelBox(end + GUTTER, slot + 2, wide - end), height: height * SQUARE })
        const edge = (kind: string, slot: number, index: number, isOn: boolean, box: Props) => (
                <div key={`${kind}/${slot}/${index}`} data-part="edge" data-on={isOn || isCoarse} className={className} style={box}>
                        <div data-part="more" data-kind={kind} style={{ position: 'absolute', left: kind === 'row' ? (box.width - SQUARE) / 2 : 0, top: kind === 'row' ? 0 : (box.height - SQUARE) / 2, width: SQUARE, height: SQUARE }} onClick={() => void dispatch({ type: 'pick', slot, index })}>
                                {children(kind)}
                        </div>
                </div>
        )
        const rows = isCoarse ? [edge('row', tall, 0, true, rangeBox(snap, [tall, 0, snap.tall - 1, side - 1]))] : spanOf(snap, left, wide).map((index) => edge('row', tall, index, sel?.[0] === tall - 1 && sel[1] === index, rangeBox(snap, [tall, index, snap.tall - 1, index])))
        const over = isCoarse ? [edge('col', Math.min(0, tall - 1), side, true, right(-1, tall + 1))] : Array.from({ length: tall + 1 }, (_, at) => edge('col', at - 1, side, sel?.[1] === side - 1 && sel[0] === at - 1, right(at - 1, 1)))
        return [isShown && !more.row && tall < snap.tall && rows, isShown && !more.col && end < wide && over]
}
