import { useWidth } from '../utils/react'
import { Drop, Icon, check, closeIcon } from '../utils/atoms'
import { orients, paperPx, papers } from './const'
import { arrowBack, pictureAsPdf } from './icons'
import type { ReactNode } from 'react'
import type { Item } from '../utils/atoms'
export interface PaperProps {
        paper: string
        orient: string
        targets?: Item[]
        target?: string
        open: boolean
        flip: (e: any) => void
        pick: (next: { paper?: string; orient?: string; target?: string }) => void
        print: () => void
        label?: string
}
export interface PrintProps extends PaperProps {
        pages: { key: string; body: ReactNode }[]
        title?: string
        close: () => void
        extra?: ReactNode
}
export const PaperPick = ({ paper, orient, targets = [], target, open, flip, pick, print, label = '印刷' }: PaperProps) => {
        const items: Item[] = [...papers.map((p) => ({ id: `p:${p.id}`, label: p.label })), ...orients.map((o, i) => ({ id: `o:${o.id}`, label: o.label, top: i === 0 })), ...targets.map((t, i) => ({ id: `t:${t.id}`, label: t.label, top: i === 0 }))]
        const run = (m: Item) => {
                if (m.id.startsWith('p:')) return pick({ paper: m.id.slice(2) })
                if (m.id.startsWith('o:')) return pick({ orient: m.id.slice(2) })
                pick({ target: m.id.slice(2) })
        }
        return (
                <div className="relative flex items-center gap-2">
                        <button onClick={flip} className="flex h-9 items-center gap-2 rounded-full bg-white/20 px-3 text-[13px]">
                                {papers.find((p) => p.id === paper)?.label} {orients.find((o) => o.id === orient)?.label} {targets.find((t) => t.id === target)?.label}
                        </button>
                        {open && <Drop align="left" cls="w-44" items={items} value={`p:${paper}`} pick={run} check={check} />}
                        <button onClick={print} className="flex h-9 items-center gap-1 rounded-full bg-white px-3 text-[13px] text-[#202124]">
                                <Icon name={pictureAsPdf} size={18} />
                                {label}
                        </button>
                </div>
        )
}
export const PrintView = ({ pages, title = '印刷表示 モード', close, extra, ...paper }: PrintProps) => {
        const sheet = paperPx(paper.paper, paper.orient)
        const { ref, w } = useWidth()
        const scale = Math.min(1, (w - 32) / sheet.width)
        return (
                <div data-print-root className="flex h-dvh flex-col overflow-hidden bg-white text-ink">
                        <header data-print-hide className="flex h-14 flex-none items-center gap-5 px-5">
                                <button className="h-[22px] text-mute" onClick={close}>
                                        <Icon name={arrowBack} size={22} />
                                </button>
                                <span className="text-[18px]">{title}</span>
                        </header>
                        <div ref={ref} data-print-scroll className="min-h-0 flex-1 overflow-y-auto bg-[#f2f2f2]">
                                <div data-print-sheet className="mx-auto flex flex-col gap-6 py-6" style={{ width: sheet.width, zoom: scale }}>
                                        {pages.map((p) => (
                                                <div key={p.key} data-print-page className="flex flex-col bg-white p-[12mm] shadow-[0_2px_12px_rgba(0,0,0,0.12)]" style={{ width: sheet.width, minHeight: sheet.height }}>
                                                        {p.body}
                                                </div>
                                        ))}
                                </div>
                        </div>
                        <div data-print-hide className="fixed bottom-6 right-8 z-30 flex items-center gap-1 rounded-full bg-[#202124] px-3 py-[6px] text-white shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
                                {extra}
                                <PaperPick {...paper} />
                                <span className="mx-1 h-6 w-px bg-white/30" />
                                <button title="終了" className="flex size-9 items-center justify-center rounded-full text-[#8ab4f8]" onClick={close}>
                                        <Icon name={closeIcon} size={20} />
                                </button>
                        </div>
                </div>
        )
}
