import { wOf, xOf } from '@ai-ax/client-ui-slide-share'
import { toScreen } from './lens.ts'
import type { Hint, Metrics, Seg } from '@ai-ax/client-ui-slide-share'

interface Guide {
        grid: Metrics | null
        hints: Hint[]
        line: Seg | null
        marks: [key: string, side: string][]
        snap: number | null
}

const _SHADOWS: Record<string, string> = { top: '0 -2px 0 0 #4185f4', bottom: '0 2px 0 0 #4185f4', in: 'inset 0 0 0 2px #4185f4' }

const _COLUMN = 'background:rgba(66,133,244,0.07);border-left:1px dashed rgba(66,133,244,0.4);border-right:1px dashed rgba(66,133,244,0.4)'

const _LINE = 'background:#4185f4;border-radius:3px;box-shadow:0 0 6px rgba(66,133,244,0.7)'

let _root: HTMLDivElement | null = null

let _marked: HTMLElement[] = []

const _put = (seg: Seg, css: string) => {
        const { left, top, width, height } = toScreen(seg)
        const node = document.createElement('div')
        node.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${height}px;${css}`
        _root!.appendChild(node)
}

const _hint = (m: Metrics, hint: Hint) => {
        const tone = hint.isPush ? '249,171,0' : '66,133,244'
        _put({ left: xOf(m, hint.start), top: hint.top ?? m.top, width: wOf(m, hint.span), height: hint.height ?? m.height }, `background:rgba(${tone},0.18);border:2px solid rgb(${tone});border-radius:2px`)
}

const _mark = (marks: [string, string][]) => {
        const nodes = marks.map(([key]) => document.querySelector(`[data-container="${key}"]`) as HTMLElement | null)
        _marked.filter((node) => !nodes.includes(node)).forEach((node) => (node.style.boxShadow = ''))
        nodes.forEach((node, at) => node && (node.style.boxShadow = _SHADOWS[marks[at][1]] ?? ''))
        _marked = nodes.filter((node): node is HTMLElement => !!node)
}

export const hideGuide = () => {
        _mark([])
        _root?.remove()
        _root = null
}

export const showGuide = (guide: Guide | null) => {
        if (!guide) return hideGuide()
        _root ??= document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:fixed;inset:0;pointer-events:none;z-index:60' }))
        _root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60'
        _root.innerHTML = ''
        const { grid, hints, line, snap } = guide
        if (grid) Array.from({ length: grid.tracks }, (_, at) => _put({ left: xOf(grid, at), top: grid.top, width: grid.colw, height: grid.height }, _COLUMN))
        if (grid) hints.forEach((hint) => _hint(grid, hint))
        if (grid && snap !== null) _put({ left: snap - 1.5, top: grid.top - 10, width: 3, height: grid.height + 20 }, `${_LINE};border-radius:2px`)
        if (line) _put(line, _LINE)
        _mark(guide.marks)
}
