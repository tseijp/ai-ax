import { atom, setAtom } from '../../../utils/react'
import { config } from '../config'
import { chatDraftAtom } from '../../atoms'
import type { ChatCommand } from '../../types'
export const chatListAtom = atom<ChatCommand[] | null>(null)
export const chatPickAtom = atom(0)
export const candsOf = (draft: string, list: ChatCommand[] | null): ChatCommand[] => {
        if (list) return list
        if (!draft.startsWith('/')) return []
        const head = draft.slice(1).trim().toLowerCase()
        return config.commands().filter((c) => c.name.toLowerCase().startsWith(head))
}
export const closeCommand = () => {
        setAtom(chatListAtom, null)
        setAtom(chatPickAtom, 0)
}
export const runCommand = async (cmd: ChatCommand) => {
        setAtom(chatDraftAtom, '')
        closeCommand()
        const next = await cmd.run()
        if (Array.isArray(next)) setAtom(chatListAtom, next)
}
export const matchCommand = (text: string): ChatCommand | undefined => {
        if (!text.startsWith('/')) return undefined
        const name = text.slice(1).trim().toLowerCase()
        return config.commands().find((c) => c.name.toLowerCase() === name) ?? candsOf(text, null)[0]
}
export const keyCommand = (e: any): boolean => {
        if (e.nativeEvent?.isComposing) return false
        const cands = candsOf(chatDraftAtom.value, chatListAtom.value)
        if (cands.length === 0) return false
        const pick = chatPickAtom.value % cands.length
        if (e.key === 'ArrowDown') return (e.preventDefault(), setAtom(chatPickAtom, (pick + 1) % cands.length), true)
        if (e.key === 'ArrowUp') return (e.preventDefault(), setAtom(chatPickAtom, (pick - 1 + cands.length) % cands.length), true)
        if (e.key === 'Escape') return (e.preventDefault(), setAtom(chatDraftAtom, ''), closeCommand(), true)
        if (e.key === 'Enter') return (e.preventDefault(), void runCommand(cands[pick]), true)
        return false
}
