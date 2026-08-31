import { createStream } from 'ai-ax/src/client'
import { atom, setAtom } from './share/atom'
import { initial } from '../game'
import type { GameState } from '../game'
export const gameAtom = atom<GameState>(initial())
export const subtitleAtom = atom('')
export const debugAtom = atom<string[]>([])
export const busyAtom = atom(false)
const stream = createStream()
const split = (raw: string) => {
        const prose = stream
                .parse(raw)
                .map((it) => it.text)
                .filter(Boolean)
                .join('\n')
        const debug = raw.split('\n').filter((line) => line.startsWith('['))
        return { prose, debug: debug.slice(-5) }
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
        let text = ''
        await stream.send(
                {
                        prompt,
                        // headers: { 'x-original-host': 'c8514zph-5173.jpe1.devtunnels.ms' }, // @TODO FIX
                },
                (u) => {
                        text = u.raw
                        const { prose, debug } = split(text)
                        setAtom(subtitleAtom, prose)
                        setAtom(debugAtom, debug)
                },
        )
        setAtom(busyAtom, false)
        const { prose } = split(text)
        if (prose) speak(prose)
        return `chat sent: ${prompt}`
}
export const me = async () => {
        const res = await fetch('/api/v1/me')
        return res.ok ? res.json() : null
}
