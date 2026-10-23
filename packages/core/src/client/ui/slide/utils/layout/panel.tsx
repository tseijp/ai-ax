export const colWidth = (k: number): number => 188 + 91 * k
export const snapCols = (from: number, to: number): number => {
        const raw = (to - 188) / 91
        const k = to < from ? Math.floor(raw) : Math.ceil(raw)
        return Math.max(1, Math.min(12, k))
}
export interface PanelDrag {
        panel: number
        col: number
        cwOf: (panel: number) => number
        onMove: (panel: number, col: number) => void
        onDone: (panel: number, col: number) => void
}
export const startPanelDrag = (e: any, opt: PanelDrag) => {
        e.preventDefault()
        const x0 = e.clientX
        let panel = opt.panel
        let cw = opt.cwOf(opt.panel)
        let col = opt.col
        const onMove = (ev: PointerEvent) => {
                panel = opt.panel + x0 - ev.clientX
                const next = opt.cwOf(panel)
                if (next !== cw) col = snapCols(cw, next)
                cw = next
                opt.onMove(panel, col)
        }
        const onUp = () => {
                window.removeEventListener('pointermove', onMove)
                window.removeEventListener('pointerup', onUp)
                opt.onDone(panel, col)
        }
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp)
}
