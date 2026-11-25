import { ins } from '@ai-ax/share'
import { GRANT, OP, SESSION } from '@ai-ax/hono-share'
import { guardOf } from '@ai-ax/hono-compiler-plan-guard'
import type { Code } from '@ai-ax/share'
import type { Op } from '@ai-ax/hono-compiler-share'

const _PLANS: Record<string, (op: Op) => Code[]> = {
        auth: () => [ins(OP.auth), ins(OP.pass)],
        mcp: () => [ins(OP.auth), ins(OP.grant), ins(OP.own, null, GRANT), ins(OP.mcp)],
        hook: (op) => [ins(OP.auth), ...guardOf(op), ins(OP.hook, null, op.hook)],
        party: (op) => [ins(OP.auth), ...guardOf(op), ins(OP.own, null, SESSION), ins(OP.party)],
        next: (op) => [ins(OP.auth), ...guardOf(op), ins(OP.pass)],
}

export const plan = (op: Op): Code[] => _PLANS[op.kind](op)
