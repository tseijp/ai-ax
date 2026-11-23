import { emit, state } from '@ai-ax/client-ui-share'
import { asked, turnsOf } from '@ai-ax/client-ui-chat-compiler-plan-procedural-talk'
import type { Code } from '@ai-ax/share'
import type { Event } from '@ai-ax/client-ui-chat-share'

const _PLANS: Record<string, (event: Event, snap: Record<string, any>) => Code[]> = {
        toggle: (_, snap) => [state({ chat: !snap.chat })],
        model: ({ model }) => [state({ model }, true)],
        clear: () => [state({ talk: [], busy: false }, true)],
        stop: () => [emit('stop')],
        send: ({ text }, snap) => {
                if (snap.busy) return []
                return [state({ talk: asked(snap.talk, text), busy: true, reply: '' }, true), emit('post', { prompt: text, messages: turnsOf(snap.talk), model: snap.model ?? '', path: snap.file ?? '' })]
        },
}

export const plan = (event: Event | null, snap: Record<string, any>): Code[] => {
        if (!event || !Object.hasOwn(_PLANS, event.type)) return []
        return _PLANS[event.type](event, snap)
}

export const types = Object.keys(_PLANS)
