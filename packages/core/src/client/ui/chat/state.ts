import { useAtomValue } from '../../react'
import { chatBusyAtom } from './atoms'
export const isChatBusy = () => chatBusyAtom.value
export const useChatBusy = () => useAtomValue(chatBusyAtom)
