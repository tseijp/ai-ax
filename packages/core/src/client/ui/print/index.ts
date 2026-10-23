import { PaperPick, PrintView } from './ui'
import { orients, paperOf, paperPx, papers } from './const'
export type { PaperSize } from './const'
export type { PaperProps, PrintProps } from './ui'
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
export const print = { printPage, papers, orients, paperOf, paperPx, fitScale, PaperPick, PrintView }
