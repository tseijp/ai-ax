import { createSpeechText } from './text'
import { chatVoiceAtom } from '../../atoms'
let speech = createSpeechText((text) => text)
export const configureVoice = (render: (text: string) => string) => (speech = createSpeechText(render))
let spoken = 0
let voices: SpeechSynthesisVoice[] = []
const FEMALE = ['Kyoko', 'O-Ren', 'Nanami', 'Ayumi', 'Haruka', 'Sayaka', 'Samantha', 'Zira', 'Aria', 'Jenny', 'Ava', 'Sonia', 'Google 日本語', 'Google US English']
const MALE = ['Otoya', 'Ichiro', 'Keita', 'David', 'Mark', 'Guy', 'Alex', 'Daniel', 'Fred', 'Andrew', 'Brian']
const speechAPI = () => (typeof speechSynthesis === 'undefined' ? null : speechSynthesis)
const loadVoices = () => (voices = speechAPI()?.getVoices() ?? [])
const voiceOf = (lang: string) => {
        if (voices.length === 0) loadVoices()
        const match = voices.filter((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)))
        return match.find((v) => FEMALE.some((name) => v.name.includes(name))) ?? match.find((v) => !MALE.some((name) => v.name.includes(name))) ?? match[0] ?? null
}
const speak = (line: string) => {
        const parts = line.match(/[A-Za-z][0-9A-Za-z]*(?: (?:[0-9]+ )*[A-Za-z][0-9A-Za-z]*)*|(?:(?![A-Za-z]).)+/g) ?? []
        parts.forEach((part) => {
                if (part.trim() === '') return
                const utter = new SpeechSynthesisUtterance(part)
                utter.lang = /^[A-Za-z]/.test(part) ? 'en-US' : 'ja-JP'
                utter.voice = voiceOf(utter.lang)
                speechAPI()?.speak(utter)
        })
}
speechAPI()?.addEventListener('voiceschanged', loadVoices)
export const voiceWrite = (text: string) => {
        if (!chatVoiceAtom.value) return
        const done = text.split('\n').slice(0, -1).join('\n')
        const lines = speech.lines(done)
        lines.slice(spoken).forEach(speak)
        spoken = lines.length
}
export const voiceEnd = (text: string) => {
        if (chatVoiceAtom.value) speech.lines(text).slice(spoken).forEach(speak)
        spoken = 0
}
export const stopVoice = () => {
        spoken = 0
        speechAPI()?.cancel()
}
