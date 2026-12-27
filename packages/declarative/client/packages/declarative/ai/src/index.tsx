import { createArea } from '@ai-ax/client-share'
import { DEVICES } from '@ai-ax/client-ai-executor'
import { AREA, COMPILER } from '@ai-ax/client-ai-share'

const _clock = () => ({ now: Date.now(), hour: new Date(Date.now()).getHours() })

export const chat = createArea(AREA, COMPILER, DEVICES, _clock)

export { Chat } from '@ai-ax/client-ai-executor'

export { MODELS } from '@ai-ax/client-ai-share'

export type { Chat as ChatState, Command, Event as ChatEvent, Habit, Talk, Tool } from '@ai-ax/client-ai-share'

export { AtomValue, Util, atom, connect, cx, part, setAtom, useAtom, useAtomValue, useSnap, useValue } from '@ai-ax/client-share'

export type { Atom, Source } from '@ai-ax/client-share'
