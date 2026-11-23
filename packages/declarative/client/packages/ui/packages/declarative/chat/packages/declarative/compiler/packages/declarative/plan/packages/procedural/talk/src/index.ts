import type { Talk } from '@ai-ax/client-ui-chat-share'

export const asked = (talk: Talk[] = [], text: string): Talk[] => [...talk, { role: 'user', text, tools: [] }, { role: 'assistant', text: '', tools: [] }]

export const turnsOf = (talk: Talk[] = []) => talk.filter((turn) => turn.text !== '').map(({ role, text }) => ({ role, content: text }))
