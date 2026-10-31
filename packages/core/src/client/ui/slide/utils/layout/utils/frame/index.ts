import { TRACKS } from '../../../../const'
export const pageWidth = 1280
export const maxShown = 4
export const minShown = 420
export const frameOf = (k: number): number => Math.round((pageWidth * k) / TRACKS)
export const SP_BREAK = frameOf(6)
export const colsOf = (width: number): number => (width < SP_BREAK ? 4 : TRACKS)
export const floorOf = (k: number): number => (k <= 4 ? frameOf(3) : Math.min(frameOf(k), SP_BREAK))
export const widthOf =
        (k: number) =>
        (avail: number): number =>
                Math.max(floorOf(k), Math.min(frameOf(k), avail))
export const gridCls = (k: number): string => (k <= 4 ? 'gap-x-4 px-4' : k < TRACKS ? 'gap-x-8 px-4' : 'gap-x-6 px-12')
export const fitCount = (width: number, max = maxShown): number => Math.max(1, Math.min(max, Math.floor(width / minShown)))
