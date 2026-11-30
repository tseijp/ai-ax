import { encode } from '@ai-ax/share'
import { parse, types } from '@ai-ax/server-ui-compiler-parse'
import { plan } from '@ai-ax/server-ui-compiler-plan'
import type { Tree } from '@ai-ax/share'
import type { Op } from '@ai-ax/server-ui-share'

export { types }

export const compile = (op: Op, tree: Tree): Uint8Array => encode(plan(parse(op), tree))
