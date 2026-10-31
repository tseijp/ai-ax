import { Frame } from '../width'
import { Drop, Icon, check, closeIcon } from '../atoms'
import { orients, paperPx, papers } from './const'
import { arrowBack, pictureAsPdf } from './icons'
import type { ReactNode } from 'react'
import type { Item } from '../atoms'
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
export interface CoverProps {
        title?: string
        close: () => void
        pill?: ReactNode
        children?: ReactNode
}
export interface SheetProps {
        pages: { key: string; body: ReactNode }[]
        paper: string
        orient: string
}
export interface PrintProps extends PaperProps, SheetProps {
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
export const Cover = ({ title = '印刷表示 モード', close, pill, children }: CoverProps) => (
        <div data-print-root className="flex h-dvh flex-1 flex-col overflow-hidden bg-white text-ink">
                <header data-print-hide className="flex h-14 flex-none items-center gap-5 px-5">
                        <button className="h-[22px] text-mute" onClick={close}>
                                <Icon name={arrowBack} size={22} />
                        </button>
                        <span className="text-[18px]">{title}</span>
                </header>
                <div data-print-scroll className="min-h-0 flex-1 overflow-y-auto bg-[#f2f2f2] [scrollbar-gutter:stable]">
                        {children}
                </div>
                <div data-print-hide className="fixed bottom-6 right-8 z-30 flex items-center gap-1 rounded-full bg-[#202124] px-3 py-[6px] text-white shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
                        {pill}
                        <span className="mx-1 h-6 w-px bg-white/30" />
                        <button title="終了" className="flex size-9 items-center justify-center rounded-full text-[#8ab4f8]" onClick={close}>
                                <Icon name={closeIcon} size={20} />
                        </button>
                </div>
        </div>
)
export const Sheets = ({ pages, paper, orient }: SheetProps) => {
        const sheet = paperPx(paper, orient)
        return (
                <Frame data-print-sheet width={sheet.width} margin={32} cls="flex flex-col gap-6 py-6">
                        {pages.map((p) => (
                                <div key={p.key} data-print-page className="flex flex-col bg-white p-[12mm] shadow-[0_2px_12px_rgba(0,0,0,0.12)]" style={{ width: sheet.width, minHeight: sheet.height }}>
                                        {p.body}
                                </div>
                        ))}
                </Frame>
        )
}
export const PrintView = ({ pages, title, close, extra, ...paper }: PrintProps) => (
        <Cover
                title={title}
                close={close}
                pill={
                        <>
                                {extra}
                                <PaperPick {...paper} />
                        </>
                }
        >
                <Sheets pages={pages} paper={paper.paper} orient={paper.orient} />
        </Cover>
)
