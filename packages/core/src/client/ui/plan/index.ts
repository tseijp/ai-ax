import { actions } from './actions'
import { ctx } from './context'
import * as date from './date'
import { viewMenu } from './const'
import { Calendar, DayView, MonthView, WeekView } from './ui/views'
import { MiniCal, Period } from './ui/pick'
import type { PlanInput, PlanState } from './types'
export type { PlanEvent, PlanInput, PlanState } from './types'
export type { PlanActions } from './actions'
const state: PlanState = { view: 'week', date: '' }
const ui = ['view', 'date']
const shell = (ai: any, input: PlanInput) => {
        ctx.ai = ai
        ctx.input = input
        ctx.today = () => ai.date || date.todayIso()
        return { ai, Calendar, WeekView, DayView, MonthView, Period, MiniCal, today: ctx.today }
}
export const plan = { state, ui, actions, shell, viewMenu, ...date }
export type PlanShell = ReturnType<typeof shell>
