import { encode } from '@ai-ax/share'
import { parse, types } from '@ai-ax/server-db-compiler-parse'
import { plan } from '@ai-ax/server-db-compiler-plan'
import type { Op, Stat } from '@ai-ax/server-db-share'

export { types }

export const compile = (op: Op, stat: Stat): Uint8Array => encode(plan(parse(op), stat))
