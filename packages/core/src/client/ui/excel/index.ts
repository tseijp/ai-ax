import { actions } from './actions'
import { shell } from './shell'
import { COLS, ROWS, indexOf, letterOf, letters, spanOf } from './const'
import { laneAt, laneEnd, lanesOf } from './utils'
import type { ExcelState } from './types'
export type { Bar, Editing, ExcelActions, ExcelState, Free, Sel, Sheet } from './types'
export type { ExcelShell } from './shell'
const state: ExcelState = { sel: { col: 0, row: 1, endCol: 0, endRow: 1 }, editing: null, filterCol: '', filterVal: '', shown: [], sortCol: '', sortDir: 'asc', group: '', groupVal: '' }
const ui = ['sel', 'editing', 'filterCol', 'filterVal', 'shown', 'sortCol', 'sortDir', 'group', 'groupVal']
export const excel = { state, ui, actions, shell, COLS, ROWS, letters, letterOf, indexOf, spanOf, lanesOf, laneAt, laneEnd }
