import { assemble } from '@ai-ax/share'
import { sync } from '@ai-ax/server-db-compiler-plan-sync'
import { write } from '@ai-ax/server-db-compiler-plan-write'
import type { Code, Item } from '@ai-ax/share'

const _PLANS: Record<string, Item[]> = { ...sync, ...write }

export const plans: Record<string, Code[]> = Object.fromEntries(Object.keys(_PLANS).map((type) => [type, assemble(_PLANS[type])]))
