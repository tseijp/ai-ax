import { todayIso } from '../date'
import type { PlanInput } from '../../types'
export const ctx: { ai: any; input: PlanInput; today: () => string } = { ai: null as any, input: { events: () => [] }, today: () => todayIso() }
