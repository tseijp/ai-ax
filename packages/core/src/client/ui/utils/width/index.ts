import { useLayoutEffect, useRef, useState } from 'react'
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
