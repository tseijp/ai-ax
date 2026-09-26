import { useLayoutEffect, useRef } from 'react'
export const useRows = (value: string, line = 20, max = 6) => {
        const ref = useRef<HTMLTextAreaElement>(null)
        useLayoutEffect(() => {
                const el = ref.current
                if (!el) return
                el.style.height = `${line}px`
                const rows = Math.max(1, Math.round(el.scrollHeight / line))
                el.style.height = `${Math.min(rows, max) * line}px`
        }, [value])
        return ref
}
