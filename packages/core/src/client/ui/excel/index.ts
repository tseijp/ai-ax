import { actions } from './actions'
import { shell } from './shell'
import { COLS, letterOf } from './const'
import { laneEnd, lanesOf } from './utils/lanes'
import { alignOf, fmt, isNum } from './utils/values'
import { dated, numeric } from './const'
import { applyQuery, groupsOf, matches, queryOf, search, shownCols, stamped, valuesOf } from './utils/values'
import type { ExcelState } from './types'
export * from './const'
export * from './utils/values'
export * from './utils/values'
export * from './utils/lanes'
export * from './utils/csv'
export type { Bar, ColDef, ColKind, Editing, ExcelActions, ExcelState, Free, Query, QueryActions, QueryProps, QueryState, Rowed, Sel, Sheet } from './types'
export type { ExcelShell } from './shell'
const state: ExcelState = { sel: { col: 0, row: 1, endCol: 0, endRow: 1 }, editing: null, filterCol: '', filterVal: '', shown: [], sortCol: '', sortDir: 'asc', group: '', groupVal: '', queryPage: '' }
const ui = ['sel', 'editing', 'filterCol', 'filterVal', 'shown', 'sortCol', 'sortDir', 'group', 'groupVal', 'queryPage']
export const excel = { state, ui, actions, shell, COLS, letterOf, lanesOf, laneEnd, fmt, alignOf, isNum, numeric, dated, applyQuery, shownCols, valuesOf, groupsOf, matches, queryOf, stamped, search }
