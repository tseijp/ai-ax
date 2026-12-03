import { encode } from '@ai-ax/share'
import { parse } from '@ai-ax/client-ui-slide-compiler-parse'
import { plan, types } from '@ai-ax/client-ui-slide-compiler-plan'
import type { Event } from '@ai-ax/client-ui-slide-share'

export { types }

export const compile = (event: Event, snap: Record<string, any>): Uint8Array => encode(plan(parse(event), snap))
