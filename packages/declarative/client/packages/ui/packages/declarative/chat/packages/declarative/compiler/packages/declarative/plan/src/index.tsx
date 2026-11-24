import { call, emit, state } from '@ai-ax/client-ui-share'
import { AREA, KEY, candsOf, chatOf, commandOf, pickOf } from '@ai-ax/client-ui-chat-share'
import { NONE, clampOf, merge, step } from '@ai-ax/client-ui-chat-compiler-plan-share'
import { turn } from '@ai-ax/client-ui-chat-compiler-plan-turn'
import { deck } from '@ai-ax/client-ui-chat-compiler-plan-deck'
import type { Code } from '@ai-ax/share'
import type { Chat, Event } from '@ai-ax/client-ui-chat-share'
import type { Step } from '@ai-ax/client-ui-chat-compiler-plan-share'

const _open = (): Step => step({ isOpen: true })

const _close = (): Step => step({ isOpen: false, isListening: false, place: [0, 0], list: null, pick: 0 }, emit('hush'), emit('listen', false))

const _hear = (isOn: boolean): Step => step({ isListening: isOn }, emit('listen', isOn))

const _boot = ({ deck: commands = [], store = {} }: Event): Step => {
        const names: [key: string, type: string][] = [['habits', 'habits'], ['list', 'chats']]
        return step({ deck: commands, store }, emit('fresh'), ...names.filter(([key]) => store[key]).map(([key, type]) => call(store[key], {}, [AREA, type])))
}

const _command = (event: Event, chat: Chat, path: string): Step => {
        const found = commandOf(chat, event.name)
        const run = deck.command(event, chat)
        if (!found?.prompt) return run
        return merge(run, turn.send({ text: found.prompt }, chat, path))
}

const _PLANS: Record<string, (event: Event, chat: Chat, path: string) => Step> = {
        ...turn,
        ...deck,
        command: _command,
        boot: _boot,
        open: _open,
        close: _close,
        toggle: (_, chat) => (chat.isOpen ? _close() : _open()),
        draft: ({ text, isClosed }, chat) => step({ draft: text, pick: 0, list: isClosed ? null : chat.list }),
        pick: ({ by }, chat) => step({ pick: (pickOf(chat) + by) % Math.max(1, candsOf(chat).length) }),
        model: ({ model }) => step({ model }),
        move: ({ offset, base, view }) => step({ place: clampOf(offset, base, view) }),
        stop: () => step({}, emit('stop')),
        voice: (_, chat) => (chat.isVoice ? step({ isVoice: false, isListening: false }, emit('hush'), emit('listen', false)) : merge(step({ isVoice: true }), _hear(true))),
        listen: (_, chat) => _hear(!chat.isListening),
        quiet: () => step({ isListening: false }),
        spoken: (_, chat) => (chat.isVoice && !chat.isBusy ? _hear(true) : NONE),
}

export const plan = (event: Event | null, snap: Record<string, any>): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        const chat = chatOf(snap)
        const { next, codes } = _PLANS[event.type](event, chat, snap.file ?? '')
        if (Object.keys(next).length === 0) return codes
        return [state({ [KEY]: { ...chat, ...next } }, true), ...codes]
}

export const types = Object.keys(_PLANS)
