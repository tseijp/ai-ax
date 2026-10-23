import { actions } from './actions'
import { ctx } from './utils/context'
import { shell } from './utils/shell'
import { COLS, letterOf } from './const'
import { laneEnd, lanesOf } from './utils/lanes'
import { alignOf, fmt } from './utils/fmt'
import { dated, numeric } from './const'
import { applyQuery, groupsOf, matches, queryOf, search, shownCols, valuesOf } from './utils/query'
import type { ExcelState } from './types'
export * from './const'
export * from './utils/fmt'
export * from './utils/query'
export * from './utils/lanes'
export * from './utils/csv'
export type { Bar, ColDef, ColKind, Editing, ExcelActions, ExcelState, Free, Query, QueryActions, QueryProps, QueryState, Rowed, Sel, Sheet } from './types'
export type { ExcelShell } from './utils/shell'
const state: ExcelState = { sel: { col: 0, row: 1, endCol: 0, endRow: 1 }, editing: null, filterCol: '', filterVal: '', shown: [], sortCol: '', sortDir: 'asc', group: '', groupVal: '' }
const ui = ['sel', 'editing', 'filterCol', 'filterVal', 'shown', 'sortCol', 'sortDir', 'group', 'groupVal']
export const excel = { state, ui, actions, shell, COLS, letterOf, lanesOf, laneEnd, fmt, alignOf, numeric, dated, applyQuery, shownCols, valuesOf, groupsOf, matches, queryOf, search }
