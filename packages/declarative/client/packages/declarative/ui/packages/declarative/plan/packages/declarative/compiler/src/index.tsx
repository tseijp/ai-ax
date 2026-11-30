import { encode } from '@ai-ax/share'
import { parse } from '@ai-ax/client-ui-plan-compiler-parse'
import { plan, types } from '@ai-ax/client-ui-plan-compiler-plan'
import type { Event } from '@ai-ax/client-ui-plan-share'

export { types }

export const compile = (event: Event, snap: Record<string, any>): Uint8Array => encode(plan(parse(event), snap))
