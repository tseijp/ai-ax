import { ins } from '@ai-ax/share'
import { OP } from '@ai-ax/server-ai-share'
import { bodyOf } from '@ai-ax/server-ai-compiler-plan-procedural-body'
import type { Code } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-ai-share'

const _PLANS: Record<string, (op: Op) => Code[]> = {
        chat: (op) => [ins(OP.mint, op.path), ins(OP.post, bodyOf(op), op.maxTurns)],
        exec: ({ path, service, allow, timeout }) => [ins(OP.load, path), ins(OP.spawn, { path, service, allow }, timeout), ins(OP.say)],
}

export const plan = (op: Op): Code[] => _PLANS[op.type](op)
