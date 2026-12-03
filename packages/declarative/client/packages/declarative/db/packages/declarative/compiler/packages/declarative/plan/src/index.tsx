import { view } from '@ai-ax/client-db-compiler-plan-view'
import { write } from '@ai-ax/client-db-compiler-plan-write'
import type { Code } from '@ai-ax/share'
import type { Event, Snap } from '@ai-ax/client-db-share'

const _PLANS: Record<string, (event: Event, snap: Snap) => Code[]> = { ...view, ...write }

export const plan = (event: Event | null, snap: Snap): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
