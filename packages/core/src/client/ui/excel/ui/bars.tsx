import { useRef } from 'react'
import { CELL, GUTTER } from '../const'
import { hueOf } from '../../kind'
import type { Bar } from '../types'
export interface BarsProps {
        bars: Bar[]
        widths: number[]
        rowTop: (row: number) => number
        onMove: (bar: Bar, from: number, to: number) => void
        onPick?: (bar: Bar) => void
}
const leftOf = (widths: number[], col: number) => GUTTER + widths.slice(0, col).reduce((a, b) => a + b, 0)
export const Bars = ({ bars, widths, rowTop, onMove, onPick }: BarsProps) => {
        const drag = useRef<{ bar: Bar; x: number; edge: 'move' | 'left' | 'right' } | null>(null)
        const colAt = (x: number) => {
                let acc = GUTTER
                for (let i = 0; i < widths.length; i++) {
                        acc += widths[i]
                        if (x < acc) return i
                }
                return widths.length - 1
        }
        const down = (bar: Bar, edge: 'move' | 'left' | 'right') => (e: any) => {
                e.stopPropagation()
                e.preventDefault()
                drag.current = { bar, x: e.clientX, edge }
                const host = e.currentTarget.closest('[data-grid]') as HTMLElement
                const rect = host.getBoundingClientRect()
                let last = { from: bar.from, to: bar.to }
                const move = (ev: MouseEvent) => {
                        const d = drag.current
                        if (!d) return
                        const col = colAt(ev.clientX - rect.left + host.scrollLeft)
                        const span = d.bar.to - d.bar.from
                        if (d.edge === 'move') last = { from: Math.max(0, col - Math.floor(span / 2)), to: Math.max(0, col - Math.floor(span / 2)) + span }
                        if (d.edge === 'left') last = { from: Math.min(col, d.bar.to), to: d.bar.to }
                        if (d.edge === 'right') last = { from: d.bar.from, to: Math.max(col, d.bar.from) }
                        const el = host.querySelector(`[data-bar="${d.bar.id}"]`) as HTMLElement | null
                        if (el) (el.style.left = `${leftOf(widths, last.from)}px`), (el.style.width = `${widths.slice(last.from, last.to + 1).reduce((a, b) => a + b, 0)}px`)
                }
                const up = () => {
                        window.removeEventListener('mousemove', move)
                        window.removeEventListener('mouseup', up)
                        const d = drag.current
                        drag.current = null
                        if (!d) return
                        if (last.from === d.bar.from && last.to === d.bar.to) return onPick?.(d.bar)
                        onMove(d.bar, last.from, last.to)
                }
                window.addEventListener('mousemove', move)
                window.addEventListener('mouseup', up)
        }
        return (
                <>
                        {bars.map((b) => {
                                const hue = b.color ? { bg: b.color, ink: '#1f1f21' } : hueOf(b.label)
                                return (
                                        <div key={b.id} data-bar={b.id} className="absolute z-20 flex cursor-grab items-center overflow-hidden rounded-md border px-2 text-[12px]" style={{ left: leftOf(widths, b.from), top: rowTop(b.row) + 3, width: widths.slice(b.from, b.to + 1).reduce((a, w) => a + w, 0), height: CELL - 6, background: hue.bg, borderColor: hue.ink, color: hue.ink }} onMouseDown={down(b, 'move')}>
                                                <span className="absolute inset-y-0 left-0 w-2 cursor-ew-resize" onMouseDown={down(b, 'left')} />
                                                <span className="truncate">{b.label}</span>
                                                <span className="absolute inset-y-0 right-0 w-2 cursor-ew-resize" onMouseDown={down(b, 'right')} />
                                        </div>
                                )
                        })}
                </>
        )
}
