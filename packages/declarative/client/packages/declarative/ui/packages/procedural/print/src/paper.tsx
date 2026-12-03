import { createElement as h, useEffect, useRef, useState } from 'react'
import { paperOf } from './page.ts'

type Props = Record<string, any>

export const Paper = ({ paper = 'a4', orient = 'portrait', margin = 32, children, style, ...rest }: Props) => {
        const ref = useRef<HTMLDivElement>(null)
        const [room, setRoom] = useState(0)
        const [width, height] = paperOf(paper, orient)
        useEffect(() => {
                const box = new ResizeObserver(() => setRoom((ref.current?.parentElement?.clientWidth ?? 0) - margin))
                box.observe(ref.current!.parentElement!)
                return () => box.disconnect()
        }, [margin])
        return h('div', { ref, 'data-part': 'print-paper', style: { width, minHeight: height, zoom: room > 0 && room < width ? room / width : 1, breakAfter: 'page', overflow: 'hidden', ...style }, ...rest }, children)
}
