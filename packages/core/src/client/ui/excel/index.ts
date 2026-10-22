import { actions } from './actions'
import { shell } from './shell'
import type { ExcelState } from './types'
export * from './const'
export * from './utils'
export type { Bar, ColDef, ColKind, Editing, ExcelActions, ExcelState, Query, Sel, Sheet } from './types'
export type { ExcelShell } from './shell'
const state: ExcelState = { sel: { col: 0, row: 1, endCol: 0, endRow: 1 }, editing: null, filterCol: '', filterVal: '', shown: [], sortCol: '', sortDir: 'asc', group: '' }
const ui = ['sel', 'editing', 'filterCol', 'filterVal', 'shown', 'sortCol', 'sortDir', 'group']
export const excel = { state, ui, actions, shell }
