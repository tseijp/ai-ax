import { sync } from '@ai-ax/server-db-compiler-plan-sync'
import { write } from '@ai-ax/server-db-compiler-plan-write'
import type { Code } from '@ai-ax/share'
import type { Op, Stat } from '@ai-ax/server-db-share'

const _PLANS: Record<string, (op: Op, stat: Stat) => Code[]> = { ...sync, ...write }

export const plan = (op: Op, stat: Stat): Code[] => _PLANS[op.type](op, stat)
