import { encode } from '@ai-ax/share'
import { parse } from '@ai-ax/client-db-compiler-parse'
import { plan, types } from '@ai-ax/client-db-compiler-plan'
import type { Event, Snap } from '@ai-ax/client-db-share'

export { types }

export const compile = (event: Event, snap: Snap): Uint8Array => encode(plan(parse(event, snap), snap))
