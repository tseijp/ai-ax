import { TRACKS } from './grid'
import { colWidth } from './panel'
export { compress, flow, spanOf, TRACKS } from './grid'
export { fit } from './fit'
export { colWidth, snapCols, startPanelDrag } from './panel'
export { clampRight, watchCapacity, watchMedia, watchTrim, watchWidth } from './watch'
export type { Placement } from './grid'
export const SP_BREAK = 640
export const TABLET_BREAK = 1024
export const PC_BREAK = colWidth(12)
export const deviceCols = (w: number): number => (w < SP_BREAK ? 4 : w < TABLET_BREAK ? 6 : 12)
export const below = (w: number): string => `(max-width: ${w - 1}px)`
export const canvasFor = (inner: number): number => Math.min(inner - 116, colWidth(12))
export const panelFor = (total: number, k: number): number => total - colWidth(k) - 116
export const gridCls = (k: number): string => (k <= 4 ? 'gap-x-4 px-4' : k < TRACKS ? 'gap-x-8 px-4' : 'gap-x-6 px-12')
export const rulerWidth = (k: number): string => {
        if (k >= TRACKS) return '100%'
        const x = k <= 4 ? 16 : 0
        return `calc((100% - ${x}px) * ${TRACKS / k} + ${x}px)`
}
export const fitCount = (width: number, max = 4): number => Math.max(1, Math.min(max, Math.floor(width / 420)))
