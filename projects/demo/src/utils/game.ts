import { ALIAS, connect, data } from 'ai-ax/src/client'
import { atom, setAtom } from './share/atom'
export interface ChatMsg {
        role: 'agent' | 'user'
        text: string
}
export const gameAtom = atom({ board: Array(9).fill('') as string[], turn: 'o', status: '' })
export const chatAtom = atom<ChatMsg[]>([])
export const busyAtom = atom(false)
const board = (): string[] => Array.from({ length: 9 }, (_, i) => data().get(`board/${i}`) ?? '')
const lines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
]
const winnerOf = (b: string[]): string => {
        for (const [i, j, k] of lines) if (b[i] && b[i] === b[j] && b[i] === b[k]) return b[i]
        return b.every((v) => v) ? 'draw' : ''
}
export const captionOf = (g: { turn: string; status: string }): string => {
        if (g.status === 'draw') return '引き分け'
        if (g.status === 'o') return 'あなたの勝ち！'
        if (g.status === 'x') return 'Claude の勝ち！'
        if (g.turn === 'x') return 'Claude の番 (×)'
        return 'あなたの番 (○)'
}
export const getTree = async () => ({ board: board(), turn: data().get('turn') ?? 'o', status: data().get('status') ?? '' })
export const placeMark = async ({ cell }: { cell: number }): Promise<string> => {
        const { turn, status } = await getTree()
        if (status) return `finished: ${status}`
        if (data().get(`board/${cell}`)) return `taken: ${cell}`
        data().set(`board/${cell}`, turn)
        data().set('turn', turn === 'o' ? 'x' : 'o')
        const win = winnerOf(board())
        if (win) data().set('status', win)
        return `placed ${turn} at ${cell}${win ? ` / result: ${win}` : ''}`
}
export const resetBoard = async (): Promise<string> => {
        data().forEach((_, k) => data().delete(k))
        data().set('turn', 'o')
        return 'board reset'
}
const push = (m: ChatMsg) => setAtom(chatAtom, (prev) => [...prev, m])
const append = (delta: string) => setAtom(chatAtom, (prev) => prev.map((m, i) => (i === prev.length - 1 ? { ...m, text: m.text + delta } : m)))
export const sendChat = async ({ prompt }: { prompt: string }): Promise<string> => {
        push({ role: 'user', text: prompt })
        push({ role: 'agent', text: '' })
        setAtom(busyAtom, true)
        const res = await fetch('/api/llm', {
                method: 'POST',
                headers: {
                        'content-type': 'application/json',
                        // 'x-original-host': 'c8514zph-5173.jpe1.devtunnels.ms',
                },
                body: JSON.stringify({ prompt }),
        })
        const reader = res.body!.getReader()
        const decoder = new TextDecoder()
        while (true) {
                const { done, value } = await reader.read()
                if (done) break
                append(decoder.decode(value, { stream: true }))
        }
        setAtom(busyAtom, false)
        return `chat sent: ${prompt}`
}
let booted = false
export const boot = () => {
        if (booted) return
        booted = true
        connect({ room: ALIAS })
        const sync = async () => setAtom(gameAtom, await getTree())
        data().observe(sync)
        sync()
}
export const me = async () => {
        const res = await fetch('/api/v1/me')
        return res.ok ? res.json() : null
}
