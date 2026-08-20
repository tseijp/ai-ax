import { atom, setAtom } from './share/atom'
import { initial } from '../game'
import type { GameState } from '../game'
export const gameAtom = atom<GameState>(initial())
export const subtitleAtom = atom('')
export const debugAtom = atom<string[]>([])
export const busyAtom = atom(false)
const split = (raw: string) => {
        const prose: string[] = []
        const debug: string[] = []
        raw.split('\n').forEach((line) => (line.startsWith('[') ? debug.push(line) : prose.push(line)))
        return { prose: prose.join('\n').replace(/\n+/g, '\n').trim(), debug: debug.slice(-5) }
}
const speak = (text: string) => {
        if (!('speechSynthesis' in window)) return
        const u = new SpeechSynthesisUtterance(text)
        u.lang = 'ja-JP'
        u.rate = 1.05
        u.pitch = 0.9
        speechSynthesis.cancel()
        speechSynthesis.speak(u)
}
export const sendChat = async ({ prompt }: { prompt: string }): Promise<string> => {
        setAtom(busyAtom, true)
        setAtom(subtitleAtom, '')
        const res = await fetch('/api/llm', {
                method: 'POST',
                headers: { 'content-type': 'application/json' }, // 'x-original-host': 'c8514zph-5173.jpe1.devtunnels.ms' }, // @TODO FIX
                body: JSON.stringify({ prompt }),
        })
        const reader = res.body!.getReader()
        const decoder = new TextDecoder()
        let text = ''
        while (true) {
                const { done, value } = await reader.read()
                if (done) break
                text += decoder.decode(value, { stream: true })
                const { prose, debug } = split(text)
                setAtom(subtitleAtom, prose)
                setAtom(debugAtom, debug)
        }
        setAtom(busyAtom, false)
        const { prose } = split(text)
        if (prose) speak(prose)
        return `chat sent: ${prompt}`
}
export const me = async () => {
        const res = await fetch('/api/v1/me')
        return res.ok ? res.json() : null
}
