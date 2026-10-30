import { useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
export interface FrameProps {
        width: number | ((avail: number) => number)
        margin?: number
        cls?: string
        style?: CSSProperties
        children?: ReactNode
        [key: string]: any
}
export const watchWidth = (el: HTMLElement | null, apply: (w: number) => void): (() => void) => {
        if (!el) return () => {}
        apply(el.clientWidth)
        const ro = new ResizeObserver(() => apply(el.clientWidth))
        ro.observe(el)
        return () => ro.disconnect()
}
export const useWidth = <T extends HTMLElement = HTMLDivElement>() => {
        const ref = useRef<T>(null)
        const [w, setW] = useState(0)
        useLayoutEffect(() => watchWidth(ref.current, setW), [])
        return { ref, w }
}
export const fitZoom = (width: number, avail: number): number => (avail > 0 ? Math.min(1, Math.max(0.1, avail / width)) : 1)
export const Frame = ({ width, margin = 0, cls = '', style, children, ...rest }: FrameProps) => {
        const { ref, w } = useWidth()
        const avail = w - margin
        const px = typeof width === 'function' ? width(avail) : width
        return (
                <div ref={ref} className="w-full">
                        <div {...rest} className={'mx-auto ' + cls} style={{ ...style, width: px, zoom: fitZoom(px, avail) }}>
                                {children}
                        </div>
                </div>
        )
}
