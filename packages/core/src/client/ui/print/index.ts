import { PaperPick, PrintView } from './ui'
import { orients, paperOf, paperPx, papers } from './const'
import { fitScale, printPage } from './utils/page'
export type { PaperSize } from './const'
export type { PaperProps, PrintProps } from './ui'
export const print = { printPage, papers, orients, paperOf, paperPx, fitScale, PaperPick, PrintView }
