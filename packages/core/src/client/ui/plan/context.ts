import type { PlanInput } from './types'
export interface Scope {
        ai: any
        input: PlanInput
        today: () => string
}
