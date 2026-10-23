import { setAtom } from '../utils/react'
import { configureVoice, voiceEnd, voiceWrite, stopVoice } from './utils/voice/speak'
import { markdown } from './utils/markdown'
import { config } from './config'
import { chatBusyAtom, chatMessagesAtom, chatModelAtom } from './atoms'
import type { ChatMsg, ChatStreamItem } from './types'
export const toMsg = (it: ChatStreamItem): ChatMsg => ({ role: 'agent', text: it.text, tools: it.tools.map((t) => ({ icon: config.icon, label: `${t.server ? `${t.server} - ` : ''}${t.name} (MCP)` })) })
export const restoreChat = (talks: { prompt: string; reply: string; tools: string[] }[]) =>
        setAtom(
                chatMessagesAtom,
                talks.flatMap((t) => [{ role: 'user', text: t.prompt } as ChatMsg, toMsg({ text: t.reply, tools: t.tools.map((name) => ({ server: '', name })) })]),
        )
configureVoice((text) => markdown.render(text))
const textOf = (items: ChatStreamItem[]): string => items.map((it) => (it.tools.length ? `${it.text}\n` : it.text)).join('\n')
export const runChat = async (prompt: string): Promise<string> => {
        if (chatBusyAtom.value) return 'busy: previous chat is still running'
        const base: ChatMsg[] = [...chatMessagesAtom.value, { role: 'user', text: prompt }]
        stopVoice()
        setAtom(chatMessagesAtom, base)
        setAtom(chatBusyAtom, true)
        const items = await config.stream.send({ prompt, path: config.path, model: chatModelAtom.value, headers: config.headers }, (u) => {
                setAtom(chatMessagesAtom, [...base, ...u.items.map(toMsg)])
                voiceWrite(textOf(u.items))
        })
        voiceEnd(textOf(items))
        setAtom(chatBusyAtom, false)
        return `chat sent: ${prompt}`
}
