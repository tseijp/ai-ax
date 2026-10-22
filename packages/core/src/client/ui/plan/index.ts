import { actions } from './actions'
import { ctx } from './context'
import { todayIso } from './date'
import { Calendar, DayView, MonthView, WeekView } from './ui/views'
import { MiniCal, Period, ViewPick } from './ui/pick'
import type { PlanInput, PlanState } from './types'
export * from './date'
export * from './const'
export type { Event, PlanInput, PlanState } from './types'
export type { PlanActions } from './actions'
const state: PlanState = { view: 'week', date: '' }
const ui = ['view', 'date']
const shell = (ai: any, input: PlanInput) => {
        ctx.ai = ai
        ctx.input = input
        ctx.today = () => ai.date || todayIso()
        return { ai, Calendar, WeekView, DayView, MonthView, Period, ViewPick, MiniCal, today: ctx.today }
}
export const plan = { state, ui, actions, shell }
export type PlanShell = ReturnType<typeof shell>
