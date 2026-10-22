export interface PaperSize {
        id: string
        label: string
        css: string
        width: number
        height: number
}
export const papers: PaperSize[] = [
        { id: 'a4', label: 'A4', css: 'A4', width: 210, height: 297 },
        { id: 'b5', label: 'B5', css: 'JIS-B5', width: 182, height: 257 },
        { id: 'a3', label: 'A3', css: 'A3', width: 297, height: 420 },
        { id: 'letter', label: 'Letter', css: 'letter', width: 215.9, height: 279.4 },
]
export const orients = [
        { id: 'portrait', label: '縦' },
        { id: 'landscape', label: '横' },
]
export const MM = 3.7795
export const paperOf = (id: string): PaperSize => papers.find((p) => p.id === id) ?? papers[0]
export const paperPx = (id: string, orient: string): { width: number; height: number } => {
        const p = paperOf(id)
        const w = orient === 'landscape' ? p.height : p.width
        const h = orient === 'landscape' ? p.width : p.height
        return { width: Math.round(w * MM), height: Math.round(h * MM) }
}
const STYLE = 'ai-ax-print'
const rule = (id: string, orient: string, margin: number) => `@page { size: ${paperOf(id).css} ${orient}; margin: ${margin}mm } @media print { html, body { height: auto !important; overflow: visible !important } }`
export const printPage = (opts: { paper: string; orient: string; margin?: number; title?: string; before?: () => void; after?: () => void }) =>
        new Promise<string>((res) => {
                const style = document.getElementById(STYLE) ?? Object.assign(document.createElement('style'), { id: STYLE })
                style.textContent = rule(opts.paper, opts.orient, opts.margin ?? 0)
                document.head.appendChild(style)
                const title = document.title
                if (opts.title) document.title = opts.title
                document.documentElement.setAttribute('data-print', `${opts.paper}-${opts.orient}`)
                opts.before?.()
                const done = () => {
                        window.removeEventListener('afterprint', done)
                        document.documentElement.removeAttribute('data-print')
                        document.title = title
                        opts.after?.()
                        res('printed')
                }
                window.addEventListener('afterprint', done)
                requestAnimationFrame(() => requestAnimationFrame(() => window.print()))
        })
export const fitScale = (paperWidth: number, available: number): number => Math.min(1, available / paperWidth)
export { PaperPick, PrintView } from './ui'
export type { PaperProps, PrintProps } from './ui'
