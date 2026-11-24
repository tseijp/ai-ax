import { call, emit } from '@ai-ax/client-ui-share'
import { AREA, commandOf } from '@ai-ax/client-ui-chat-share'
import { NONE, step } from '@ai-ax/client-ui-chat-compiler-plan-share'
import { noted, ordered, partOf } from '@ai-ax/client-ui-chat-compiler-plan-deck-habit'
import { listOf, seqOf, woven } from '@ai-ax/client-ui-chat-compiler-plan-deck-history'
import type { Code } from '@ai-ax/share'
import type { Chat, Command, Event } from '@ai-ax/client-ui-chat-share'
import type { Step } from '@ai-ax/client-ui-chat-compiler-plan-share'

const _CLOSED = { draft: '', list: null, pick: 0 }

const _named = (store: Record<string, string>, key: string, input: any, type = ''): Code[] => (store[key] ? [call(store[key], input, type ? [AREA, type] : null)] : [])

const _KINDS: Record<string, (found: Command, chat: Chat, now: number) => Step> = {
        new: (_, chat) => (chat.isBusy ? NONE : step({ talk: [], seq: 0, mark: 0 }, emit('hush'), emit('fresh'))),
        resume: (_, chat, now) => (chat.isBusy ? NONE : step({ list: listOf(chat.chats, now) })),
        chat: (found, chat) => step({ id: found.name }, ..._named(chat.store, 'load', { chat: found.name }, 'restored')),
        call: (found) => step({}, call(found.call!, {})),
        prompt: () => NONE,
}

export const deck = {
        command: ({ name, now }: Event, chat: Chat): Step => {
                const found = commandOf(chat, name)
                const part = partOf(now)
                if (!found) return NONE
                const run = (_KINDS[found.kind ?? (found.call ? 'call' : 'prompt')] ?? _KINDS.prompt)(found, chat, now)
                if (found.kind === 'chat') return step({ ..._CLOSED, ...run.next }, ...run.codes)
                const habits = noted(chat.habits, name, part, chat.last)
                return step({ ..._CLOSED, last: name, habits, deck: ordered(chat.deck, habits, part, name), ...run.next }, ...run.codes, ..._named(chat.store, 'habit', { name, part, after: chat.last }))
        },
        chats: ({ result }: Event): Step => step({ chats: Array.isArray(result) ? result : [] }),
        habits: ({ result, now }: Event, chat: Chat): Step => step({ habits: Array.isArray(result) ? result : [], deck: ordered(chat.deck, Array.isArray(result) ? result : [], partOf(now), chat.last) }),
        restored: ({ result }: Event): Step => (Array.isArray(result) ? step({ talk: woven(result), seq: seqOf(result), mark: 0 }) : NONE),
        kept: (_: Event, chat: Chat): Step => step({}, ..._named(chat.store, 'list', {}, 'chats')),
}
