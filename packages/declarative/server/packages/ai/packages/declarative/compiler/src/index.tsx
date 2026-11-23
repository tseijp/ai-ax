import { encode } from '@ai-ax/share'
import { parse } from '@ai-ax/server-ai-compiler-parse'
import { plan } from '@ai-ax/server-ai-compiler-plan'
import { TYPES } from '@ai-ax/server-ai-compiler-share'
import type { Op } from '@ai-ax/server-ai-share'

export const types = TYPES

export const compile = (op: Op): Uint8Array => encode(plan(parse(op)))
