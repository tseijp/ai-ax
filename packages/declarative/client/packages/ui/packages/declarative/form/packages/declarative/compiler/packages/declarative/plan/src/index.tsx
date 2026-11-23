import { emit, state } from '@ai-ax/client-ui-share'
import { lacksOf, rowOf } from '@ai-ax/client-ui-form-compiler-plan-procedural-row'
import type { Code } from '@ai-ax/share'
import type { Event } from '@ai-ax/client-ui-form-share'

const _PLANS: Record<string, (event: Event, snap: Record<string, any>) => Code[]> = {
        input: ({ name, value }, snap) => [state({ draft: { ...snap.draft, [name]: value }, lacks: [] }, true)],
        reset: () => [state({ draft: {}, sent: false, lacks: [] }, true)],
        submit: ({ page, names, required = [], path }, snap) => {
                const lacks = lacksOf(required, snap.draft)
                if (lacks.length) return [state({ lacks }, true)]
                return [state({ sending: true }, true), emit('post', { path, body: { page, names, rows: [rowOf(names, snap.draft)] } })]
        },
}

export const plan = (event: Event | null, snap: Record<string, any>): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
