import { atom, useAtomValue } from '../utils/react'
import { models } from './const'
import type { ChatMsg } from './types'
export const chatOpenAtom = atom(false)
export const chatMessagesAtom = atom<ChatMsg[]>([])
export const chatDraftAtom = atom('')
export const chatPosAtom = atom<[number, number]>([0, 0])
export const chatModelAtom = atom(models[0].id)
export const chatBusyAtom = atom(false)
export const chatVoiceAtom = atom(false)
export const isChatBusy = () => chatBusyAtom.value
export const useChatBusy = () => useAtomValue(chatBusyAtom)
