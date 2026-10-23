import { actions } from './actions'
import * as date from './utils/date'
import { viewMenu } from './const'
import { shell } from './utils/shell'
import type { PlanState } from './types'
export type { PlanEvent, PlanInput, PlanState } from './types'
export type { PlanActions } from './actions'
const state: PlanState = { view: 'week', date: '' }
const ui = ['view', 'date']
export const plan = { state, ui, actions, shell, viewMenu, ...date }
export type { PlanShell } from './utils/shell'
