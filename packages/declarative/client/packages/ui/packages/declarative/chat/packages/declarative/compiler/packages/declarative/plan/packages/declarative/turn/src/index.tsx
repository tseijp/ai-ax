import { call, emit } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-chat-share'
import { NONE, step } from '@ai-ax/client-ui-chat-compiler-plan-share'
import { asked, caption, replyOf, textOf, turnsOf } from '@ai-ax/client-ui-chat-compiler-plan-turn-talk'
import { linesOf, partsOf } from '@ai-ax/client-ui-chat-compiler-plan-turn-speech'
import type { Code } from '@ai-ax/share'
import type { Chat, Event } from '@ai-ax/client-ui-chat-share'
import type { Step } from '@ai-ax/client-ui-chat-compiler-plan-share'

const _keep = (chat: Chat, items: Event['items']): [seq: number, codes: Code[]] => {
        const { reply, tools } = replyOf(items)
        const prompt = chat.talk[chat.mark - 1]?.text ?? ''
        if (reply === '') return [chat.seq, []]
        if (!chat.store.keep) return [chat.seq + 1 + tools.length, []]
        return [chat.seq + 1 + tools.length, [call(chat.store.keep, { chat: chat.id, title: caption(prompt), seq: chat.seq + 1, prompt, reply, model: chat.model, tools }, [AREA, 'kept'])]]
}

export const turn = {
        send: ({ text }: Event, chat: Chat, path: string): Step => {
                if (chat.isBusy) return NONE
                const post = emit('post', { prompt: text, messages: turnsOf(chat.talk), model: chat.model, path })
                return step({ talk: asked(chat.talk, text), isBusy: true, isListening: false, mark: chat.talk.length + 1, draft: '', list: null, pick: 0, spoken: 0 }, emit('hush'), emit('listen', false), post)
        },
        stream: ({ items, isDone }: Event, chat: Chat): Step => {
                const lines = chat.isVoice ? linesOf(textOf(items), isDone) : []
                const [seq, keep] = isDone ? _keep(chat, items) : [chat.seq, []]
                const speak = lines.length > chat.spoken ? [emit('speak', partsOf(lines.slice(chat.spoken)))] : []
                const rest = isDone && chat.isVoice ? [emit('rest')] : []
                return step({ talk: [...chat.talk.slice(0, chat.mark), ...items], isBusy: !isDone, spoken: lines.length, seq }, ...speak, ...keep, ...rest)
        },
}
