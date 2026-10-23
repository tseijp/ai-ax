import { todayIso } from '../date'
import { ctx } from '../context'
import { Calendar, DayView, MonthView, WeekView } from '../../ui/views'
import { MiniCal, Period } from '../../ui/pick'
import type { PlanInput } from '../../types'
export const shell = (ai: any, input: PlanInput) => {
        ctx.ai = ai
        ctx.input = input
        ctx.today = () => ai.date || todayIso()
        return { ai, Calendar, WeekView, DayView, MonthView, Period, MiniCal, today: ctx.today }
}
export type PlanShell = ReturnType<typeof shell>
