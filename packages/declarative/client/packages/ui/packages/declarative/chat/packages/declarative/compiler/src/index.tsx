import { encode } from '@ai-ax/share'
import { chatOf } from '@ai-ax/client-ui-chat-share'
import { parse } from '@ai-ax/client-ui-chat-compiler-parse'
import { plan, types } from '@ai-ax/client-ui-chat-compiler-plan'
import type { Event } from '@ai-ax/client-ui-chat-share'

export { types }

export const compile = (event: Event, snap: Record<string, any>): Uint8Array => encode(plan(parse(event, chatOf(snap)), snap))
