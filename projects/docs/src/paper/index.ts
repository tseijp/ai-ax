import { createInk } from './ink'
import { createPrint } from './print'
import { createSheet } from './sheet'
import { createStage } from './stage'
import type { Stage, StageOptions } from './stage/types'

const PARTS = { createSheet, createInk, createPrint }

export const createPaper = (options: StageOptions): Stage => createStage(options, PARTS)
