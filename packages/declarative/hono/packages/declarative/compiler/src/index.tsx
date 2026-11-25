import { bind, encode } from '@ai-ax/share'
import { parse, types } from '@ai-ax/hono-compiler-parse'
import { plans } from '@ai-ax/hono-compiler-plan'
import type { Facts } from '@ai-ax/hono-share'

export { types }

export const prepared: Record<string, Uint8Array> = Object.fromEntries(Object.keys(plans).map((type) => [type, encode(plans[type])]))

export const compile = (facts: Facts): Uint8Array => {
        const vars = parse(facts)
        return bind(prepared[vars.type], vars)
}
