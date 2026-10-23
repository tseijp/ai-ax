import { atom, setAtom } from '../../../utils/react'
import { chatDraftAtom } from '../../atoms'
export const chatListenAtom = atom(false)
let recognizer: any = null
const create = () => {
        const Recognition = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
        if (!Recognition) return null
        const rec = new Recognition()
        rec.lang = 'ja-JP'
        rec.continuous = true
        rec.interimResults = false
        rec.onresult = (e: any) => {
                let text = ''
                for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) text += e.results[i][0].transcript
                if (text !== '') setAtom(chatDraftAtom, chatDraftAtom.value + text)
        }
        rec.onend = () => setAtom(chatListenAtom, false)
        return rec
}
export const toggleListen = () => {
        if (chatListenAtom.value) return void recognizer?.stop()
        recognizer = recognizer ?? create()
        if (!recognizer) return
        recognizer.start()
        setAtom(chatListenAtom, true)
}
