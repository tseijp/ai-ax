import { explain } from '@ai-ax/share'
import { OPS, fire, on, snap } from '@ai-ax/client-share'
import { compile, types } from '@ai-ax/client-ai-compiler'
import { execute } from '@ai-ax/client-ai-executor'
import { AREA } from '@ai-ax/client-ai-share'
import type { Event } from '@ai-ax/client-ai-share'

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

export { Chat } from '@ai-ax/client-ai-executor'

export { MODELS } from '@ai-ax/client-ai-share'

export type { Chat as ChatState, Command, Event as ChatEvent, Habit, Talk, Tool } from '@ai-ax/client-ai-share'

export { AtomValue, Util, atom, connect, cx, part, setAtom, useAtom, useAtomValue, useSnap, useValue } from '@ai-ax/client-share'

export type { Atom, Source } from '@ai-ax/client-share'
