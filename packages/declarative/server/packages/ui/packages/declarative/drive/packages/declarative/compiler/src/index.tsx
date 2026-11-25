import { encode } from '@ai-ax/share'
import { parse, types } from '@ai-ax/server-ui-drive-compiler-parse'
import { plan } from '@ai-ax/server-ui-drive-compiler-plan'
import type { Op, Stat } from '@ai-ax/server-ui-drive-share'

export { types }

export const compile = (op: Op, stat: Stat): Uint8Array => encode(plan(parse(op), stat))
