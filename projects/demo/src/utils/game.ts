import YProvider from 'y-partyserver/provider'
import { init } from 'aiax/src/client/index'
import { atom, setAtom } from './share/atom'
import type * as Y from 'yjs'
export interface ChatMsg {
        role: 'agent' | 'user'
        text: string
}
export const gameAtom = atom({ board: Array(9).fill('') as string[], turn: 'o', status: '' })
export const chatAtom = atom<ChatMsg[]>([])
export const busyAtom = atom(false)
let doc: Y.Doc
export const bind = (d: Y.Doc) => (doc = d)
const tree = () => doc.getMap<any>('tree')
const cells = (): string[] => Array.from({ length: 9 }, (_, i) => tree().get(`board/${i}`) ?? '')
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
export const getTree = async () => ({ board: cells(), turn: tree().get('turn') ?? 'o', status: tree().get('status') ?? '' })
export const placeMark = async ({ cell }: { cell: number }): Promise<string> => {
        const { turn, status } = await getTree()
        if (status) return `finished: ${status}`
        if (tree().get(`board/${cell}`)) return `taken: ${cell}`
        tree().set(`board/${cell}`, turn)
        tree().set('turn', turn === 'o' ? 'x' : 'o')
        const win = winnerOf(cells())
        if (win) tree().set('status', win)
        return `placed ${turn} at ${cell}${win ? ` / result: ${win}` : ''}`
}
export const resetBoard = async (): Promise<string> => {
        tree().forEach((_, k) => tree().delete(k))
        tree().set('turn', 'o')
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
                        'x-original-host': 'c8514zph-5173.jpe1.devtunnels.ms',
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
        const provider = new YProvider(location.host, 'my-room', undefined, { party: 'v1' })
        bind(provider.doc)
        init(provider.doc)
        const sync = async () => setAtom(gameAtom, await getTree())
        tree().observe(sync)
        sync()
}
export const me = async () => {
        const res = await fetch('/api/v1/me')
        return res.ok ? res.json() : null
}
