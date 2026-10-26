import { useClient } from '../utils/client'
import { todayIso } from './utils/date'
import { Calendar as CalendarView } from './atoms/views'
import { MiniCal, Period as PeriodView } from './atoms/pick'
import type { PeriodProps } from './atoms/pick'
import type { PlanInput } from './types'
export const shell = (ai: any, input: PlanInput) => {
        const today = () => ai.date || todayIso()
        const act = (action: string, data: any = {}) => void ai[action](data)
        const Calendar = () => {
                const { view } = useClient(ai)
                return <CalendarView view={view} date={today()} events={input.events()} onCell={input.onCell} onDay={input.onDay} onEvent={input.onEvent} onMove={input.onMove} />
        }
        const Period = (p: PeriodProps) => <PeriodView {...p} view={useClient(ai).view} act={act} />
        return { ai, MiniCal, today, Calendar, Period }
}
export type PlanShell = ReturnType<typeof shell>
