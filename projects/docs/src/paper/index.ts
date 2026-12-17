import { createInk } from './ink'
import { createPrint } from './print'
import { createSheet } from './sheet'
import { createStage } from './stage'
import type { Paper, PaperOptions } from './types'

export const createPaper = (options: PaperOptions): Paper => createStage(options, { createSheet, createInk, createPrint })
