import useBaseUrl from '@docusaurus/useBaseUrl'
import { useEffect, useRef } from 'react'
import { press } from '../press'
import list from './shot.json'
import type { CSSProperties } from 'react'

interface ShotProps {
        name: string
        alt?: string
        isLead?: boolean
}

interface Entry {
        src: string
        width: number
        height: number
        parts: number[][]
}

const toPercent = (value: number) => `${value * 100}%`

const boxOf = ([x, y, w, h]: number[], { width, height }: Entry): CSSProperties => ({
        left: toPercent(x / width),
        top: toPercent(y / height),
        width: toPercent(w / width),
        height: toPercent(h / height),
})

const shiftOf = ([x, y, w, h]: number[], { width, height }: Entry): CSSProperties => ({
        left: toPercent(-x / w),
        top: toPercent(-y / h),
        width: toPercent(width / w),
        height: toPercent(height / h),
})

const loopOf = ([x, y, w, h]: number[], { width, height }: Entry) => {
        const [l, t, r, b] = [x / width, y / height, (x + w) / width, (y + h) / height].map(toPercent)
        return `0 0, ${l} ${t}, ${l} ${b}, ${r} ${b}, ${r} ${t}, ${l} ${t}, 0 0`
}

const holeOf = (entry: Entry) => {
        const loops = entry.parts.map((part) => loopOf(part, entry))
        return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, ${loops.join(', ')})`
}

export const Shot = ({ name, alt = '', isLead = false }: ShotProps) => {
        const frame = useRef<HTMLElement>(null)
        const entry = (list as Record<string, Entry>)[name]
        const src = useBaseUrl(`/shot/${entry.src}`)
        const rects = [[0, 0, entry.width, entry.height], ...entry.parts]
        const load = isLead ? 'eager' : 'lazy'
        const rank = isLead ? 'high' : 'auto'
        const image = { src, width: entry.width, height: entry.height, draggable: false, decoding: 'async' as const }
        useEffect(() => {
                const els = [...frame.current!.children] as HTMLElement[]
                const drops = els.map((el, index) => press.add(el, { frame: frame.current!, index, count: els.length }))
                return () => drops.forEach((drop) => drop())
        }, [])
        return (
                <figure className="ax-shot" ref={frame} style={{ aspectRatio: `${entry.width} / ${entry.height}` }}>
                        {rects.map((rect, index) => (
                                <div className="ax-piece" key={index} style={boxOf(rect, entry)}>
                                        <img
                                                {...image}
                                                alt={index ? '' : alt}
                                                loading={load}
                                                fetchPriority={rank}
                                                style={{ ...shiftOf(rect, entry), clipPath: index ? undefined : holeOf(entry) }}
                                        />
                                </div>
                        ))}
                </figure>
        )
}
