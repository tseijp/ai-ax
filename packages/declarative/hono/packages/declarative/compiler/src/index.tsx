import { encode } from '@ai-ax/share'
import { parse } from '@ai-ax/hono-compiler-parse'
import { plan } from '@ai-ax/hono-compiler-plan'
import type { Facts } from '@ai-ax/hono-share'

export const compile = (facts: Facts): Uint8Array => encode(plan(parse(facts)))
