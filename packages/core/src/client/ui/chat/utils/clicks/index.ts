import { setAtom } from '../../../utils/react'
import { stopVoice } from '../voice/speak'
import { resetChat } from '../place'
import { config } from '../config'
import { closeCommand, keyCommand, matchCommand, runCommand } from '../command'
import { chatBusyAtom, chatDraftAtom, chatModelAtom, chatOpenAtom, chatVoiceAtom } from '../../atoms'
export const openChat = () => setAtom(chatOpenAtom, true)
export const closeChat = () => {
        resetChat()
        stopVoice()
        closeCommand()
        setAtom(chatOpenAtom, false)
}
export const toggleChat = () => {
        if (chatOpenAtom.value) return closeChat()
        openChat()
}
export const editChat = (e: any) => {
        closeCommand()
        setAtom(chatDraftAtom, e.target.value)
}
export const submitChat = () => {
        const text = chatDraftAtom.value.trim()
        if (text === '' || chatBusyAtom.value) return
        const cmd = matchCommand(text)
        if (cmd) return void runCommand(cmd)
        setAtom(chatDraftAtom, '')
        void config.send({ prompt: text })
}
export const enterChat = (e: any) => {
        if (keyCommand(e)) return
        if (e.key !== 'Enter' || e.nativeEvent?.isComposing || e.shiftKey) return
        e.preventDefault()
        submitChat()
}
export const helloChat = (prompt: string) => () => {
        const cmd = matchCommand(prompt)
        if (cmd) return void runCommand(cmd)
        void config.send({ prompt })
}
export const toggleVoice = () => {
        if (chatVoiceAtom.value) stopVoice()
        setAtom(chatVoiceAtom, !chatVoiceAtom.value)
}
export const pickModel = (m: any) => {
        config.menu.close()
        setAtom(chatModelAtom, m.id)
}
