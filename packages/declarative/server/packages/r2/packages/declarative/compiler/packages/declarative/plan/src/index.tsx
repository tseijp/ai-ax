import { assemble } from '@ai-ax/share'
import { file } from '@ai-ax/server-r2-compiler-plan-file'
import { text } from '@ai-ax/server-r2-compiler-plan-text'
import type { Code, Item } from '@ai-ax/share'

const _PLANS: Record<string, Item[]> = { ...file, ...text }

export const plans: Record<string, Code[]> = Object.fromEntries(Object.keys(_PLANS).map((type) => [type, assemble(_PLANS[type])]))
