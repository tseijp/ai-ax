import { SLOT, ins } from '@ai-ax/share'
import { GRANT, OP, SESSION } from '@ai-ax/hono-share'
import type { Code } from '@ai-ax/share'

const _GUARD: Code = ins(OP.guard, SLOT.isPage)

export const plans: Record<string, Code[]> = {
        auth: [ins(OP.auth), ins(OP.pass)],
        mcp: [ins(OP.auth), ins(OP.grant), ins(OP.own, GRANT), ins(OP.mcp)],
        'hook.open': [ins(OP.auth), ins(OP.hook, SLOT.hook)],
        hook: [ins(OP.auth), _GUARD, ins(OP.hook, SLOT.hook)],
        party: [ins(OP.auth), _GUARD, ins(OP.own, SESSION), ins(OP.party)],
        next: [ins(OP.auth), _GUARD, ins(OP.pass)],
}
