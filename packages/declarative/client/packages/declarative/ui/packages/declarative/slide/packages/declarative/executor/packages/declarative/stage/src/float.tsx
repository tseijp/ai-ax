import { useEffect, useId, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { stop, useScope } from '@ai-ax/client-share'
import { createFloat, createSide } from '@ai-ax/client-ui-slide-executor-stage-anchor'

type Props = Record<string, any>

// @MEMO Float を zoom する要素の中に描かないこと (body へ portal で描く)。中に描くと page の縮小で toolbar も小さくなり操作できない。90 度回転した拡大表示 (isRotated) の間だけは portal にしない (画面の座標と回転した座標がずれる)
export const Float = ({ children, gap = 8, band = 0, style, ...rest }: Props) => {
        const { isRotated } = useScope()
        const id = useId()
        const anchor = useRef<HTMLSpanElement>(null)
        const float = useMemo(() => createFloat(id, gap, band), [id, gap, band])
        const at = useSyncExternalStore(float.subscribe, float.snap)
        const marks = { 'data-part': 'slide-float', 'data-float': id, 'data-keep-select': '', onClick: stop, onPointerDown: stop }
        useLayoutEffect(float.measure)
        useEffect(() => {
                const host = anchor.current?.parentElement
                return host ? float.mount(host) : undefined
        }, [float, isRotated])
        if (isRotated) return <div {...marks} style={{ position: 'absolute', left: 0, bottom: '100%', marginBottom: gap, zIndex: 20, width: 'max-content', maxWidth: '92dvh', pointerEvents: 'auto', ...style }} {...rest}>{children}</div>
        return (
                <>
                        <span ref={anchor} data-part="slide-float-anchor" data-float-anchor={id} style={{ display: 'none' }} />
                        {createPortal(<div {...marks} data-below={!!at?.[2]} style={{ position: 'fixed', left: at?.[0] ?? 0, top: at?.[1] ?? 0, zIndex: 20, width: 'max-content', maxWidth: at?.[3] || undefined, visibility: at ? 'visible' : 'hidden', ...style }} {...rest}>{children}</div>, document.body)}
                </>
        )
}

export const Side = ({ edge = 'right', gap = 4, children, style, ...rest }: Props) => {
        const { isShown, isRotated } = useScope()
        const id = useId()
        const anchor = useRef<HTMLSpanElement>(null)
        const side = useMemo(() => createSide(id, edge, gap), [id, edge, gap])
        const at = useSyncExternalStore(side.subscribe, side.snap)
        const marks = { 'data-part': 'slide-side', 'data-side': id, 'data-keep-select': '', onClick: stop }
        useLayoutEffect(() => side.measure(!!isShown && !isRotated))
        useEffect(() => {
                const host = anchor.current?.closest('[data-sec]')
                return host ? side.mount(host) : undefined
        }, [side, isShown, isRotated])
        if (!isShown) return null
        if (isRotated) return <div {...marks} style={{ position: 'absolute', top: '50%', [edge]: gap, transform: 'translateY(-50%)', zIndex: 20, ...style }} {...rest}>{children}</div>
        return (
                <>
                        <span ref={anchor} data-part="slide-side-anchor" data-side-anchor={id} style={{ display: 'none' }} />
                        {createPortal(<div {...marks} style={{ position: 'fixed', left: at?.[0] ?? 0, top: at?.[1] ?? 0, zIndex: 20, visibility: at ? 'visible' : 'hidden', ...style }} {...rest}>{children}</div>, document.body)}
                </>
        )
}
