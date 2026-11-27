import { explain } from '@ai-ax/share'
import { OPS, fire, on, snap } from '@ai-ax/client-ui-share'
import { compile, types } from '@ai-ax/client-ui-chat-compiler'
import { execute } from '@ai-ax/client-ui-chat-executor'
import { AREA } from '@ai-ax/client-ui-chat-share'
import type { Event } from '@ai-ax/client-ui-chat-share'

const _EMPTY = 8

const _handle = (event: Event) => {
        const bytes = compile({ now: Date.now(), ...event }, snap())
        execute(bytes)
        return bytes.length > _EMPTY
}

on(AREA, _handle)

export const chat = {
        types,
        compile,
        execute,
        explain: (bytes: Uint8Array) => explain(bytes, OPS),
        dispatch: (event: Event) => fire(AREA, event),
}

export { Chat } from '@ai-ax/client-ui-chat-executor'

export { MODELS } from '@ai-ax/client-ui-chat-share'

export type { Chat as ChatState, Command, Event as ChatEvent, Habit, Talk, Tool } from '@ai-ax/client-ui-chat-share'
