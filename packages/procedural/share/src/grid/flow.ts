export const TRACKS = 12

export const PAGE_WIDTH = 1280

export const MAX_SHOWN = 4

export const MIN_SHOWN = 420

export const frameOf = (cols: number): number => Math.round((PAGE_WIDTH * cols) / TRACKS)

export const SP_BREAK = frameOf(6)

export const colsOf = (width: number): number => (width < SP_BREAK ? 4 : TRACKS)

export const shownOf = (width: number, max = MAX_SHOWN): number => Math.max(1, Math.min(max, Math.floor(width / MIN_SHOWN)))
