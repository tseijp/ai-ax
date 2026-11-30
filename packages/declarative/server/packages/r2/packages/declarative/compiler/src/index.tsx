import { bind, encode } from '@ai-ax/share'
import { parse, types } from '@ai-ax/server-r2-compiler-parse'
import { plans } from '@ai-ax/server-r2-compiler-plan'
import type { Op } from '@ai-ax/server-r2-share'

export { types }

export const prepared: Record<string, Uint8Array> = Object.fromEntries(Object.keys(plans).map((type) => [type, encode(plans[type])]))

export const compile = (op: Op): Uint8Array => {
        const vars = parse(op)
        return bind(prepared[vars.type], vars)
}
