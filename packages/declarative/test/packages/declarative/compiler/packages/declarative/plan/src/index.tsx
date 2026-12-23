import { assemble } from '@ai-ax/test-share'
import { act } from '@ai-ax/test-compiler-plan-act'
import { rule } from '@ai-ax/test-compiler-plan-rule'
import { book } from '@ai-ax/test-compiler-plan-book'
import type { Code } from '@ai-ax/share'

export const plans: Record<string, Code[]> = Object.fromEntries(Object.keys(act).map((kind) => [kind, assemble([...act[kind], ...(rule[kind] ?? []), ...(book[kind] ?? [])])]))

export * as q from '@ai-ax/test-compiler-plan-share'
