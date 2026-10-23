import { todayIso } from './utils/date'
import { createViews } from './atoms/views'
import { MiniCal, createPick } from './atoms/pick'
import type { PlanInput } from './types'
export const shell = (ai: any, input: PlanInput) => {
        const today = () => ai.date || todayIso()
        const scope = { ai, input, today }
        const parts: any = {}
        ;[createViews, createPick].forEach((build) => Object.assign(parts, build(scope, parts)))
        return { ai, MiniCal, today, ...parts }
}
export type PlanShell = ReturnType<typeof shell>
