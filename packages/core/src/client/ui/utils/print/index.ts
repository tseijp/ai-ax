import { Cover, PaperPick, PrintView, Sheets } from './ui'
import { orients, paperOf, paperPx, papers } from './const'
import { printPage } from './utils/page'
export type { PaperSize } from './const'
export type { CoverProps, PaperProps, PrintProps, SheetProps } from './ui'
export const print = { printPage, papers, orients, paperOf, paperPx, PaperPick, PrintView, Cover, Sheets }
