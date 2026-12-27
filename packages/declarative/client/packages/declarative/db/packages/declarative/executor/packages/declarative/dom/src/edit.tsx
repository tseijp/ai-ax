import { useLayoutEffect, useRef } from 'react'
import { SQUARE } from '@ai-ax/client-db-share'
import { rectOf } from '@ai-ax/client-db-executor-dom-touch'
import { useGrid } from './cell.tsx'
import { boxOf } from './box.ts'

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
