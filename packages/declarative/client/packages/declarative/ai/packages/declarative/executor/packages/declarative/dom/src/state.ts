import { AREA, COMPILER } from '@ai-ax/client-ai-share'
import type { Command, Chat } from '@ai-ax/client-ai-share'

const _seen = (name: string, { deck, list, draft, pick, isBusy, isListening, talk, chats }: Chat, args?: any) =>
        COMPILER.seen(name, { deck, list, draft, pick, isBusy, isListening, talk: name === 'hints' ? talk.map(() => 0) : [], chats: chats.slice(0, 1) }, args)

const _listed = (name: string, chat: Chat, args?: any): Command[] => _seen(name, chat, args).map((at: number) => (chat.list && name === 'cands' ? chat.list : chat.deck)[at])

export const chatOf = (snap: Record<string, any>): Chat => snap[AREA] ?? COMPILER.fresh

export const candsOf = (chat: Chat) => _listed('cands', chat)

export const hintsOf = (chat: Chat) => _listed('hints', chat)

export const startersOf = (chat: Chat, skip: string[], max: number) => _listed('starters', chat, [skip, max])

export const pickOf = (chat: Chat): number => _seen('pick', chat)

export const stateOf = (chat: Chat): string => _seen('state', chat)
