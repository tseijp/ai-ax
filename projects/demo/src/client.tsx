import './style.css'
import { signIn } from '@hono/auth-js/react'
import { createRoot } from 'react-dom/client'
import useSWRImmutable from 'swr/immutable'
import { z } from 'zod'
import { aiax } from 'ai-ax/src'
import { createStream } from 'ai-ax/src/client'
import { atom, setAtom, useAtomValue, useClient } from 'ai-ax/src/react'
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
const board = (): string[] => Array.from({ length: 9 }, (_, i) => ai.data().get(`board/${i}`) ?? '')
const winnerOf = (b: string[]): string => {
        for (const [i, j, k] of lines) if (b[i] && b[i] === b[j] && b[i] === b[k]) return b[i]
        return b.every((v) => v) ? 'draw' : ''
}
const chatAtom = atom<{ role: string; text: string }[]>([])
const busyAtom = atom(false)
const stream = createStream()
const ai = aiax({ turn: 'o', status: '' }, { name: 'demo', tree: '盤面を返す。board/0..8 が盤面 ("" | "o" | "x")、turn は手番、status は勝敗 ("" | "o" | "x" | "draw")。操作前の観測用', own: ({ sub }) => sub })
        .describe('マルバツゲーム。o が人間、x が AI。', (a) =>
                a
                        .action('place_mark', '空いているマスへ現在の手番の印を置く。縦横斜めに 3 つ並ぶと勝敗が確定する', { cell: z.number().min(0).max(8).describe('マス番号 0-8 (0 が左上、右へ 1, 2、次の行が 3, 4, 5)') }, async ({ cell }) => {
                                if (ai.status) return `finished: ${ai.status}`
                                if (ai.data().get(`board/${cell}`)) return `taken: ${cell}`
                                ai.data().set(`board/${cell}`, ai.turn)
                                ai.turn = ai.turn === 'o' ? 'x' : 'o'
                                const win = winnerOf(board())
                                if (win) ai.status = win
                                return `placed at ${cell}${win ? ` / result: ${win}` : ''}`
                        })
                        .action('reset_board', '盤面を初期化して新しい対局を始める (先手は人間の o)', async () => {
                                ai.data().forEach((_: any, k: string) => ai.data().delete(k))
                                ai.turn = 'o'
                                return 'board reset'
                        }),
        )
        .client('send_chat', 'AI (Claude) へ prompt を送り、MCP 経由で対局させる。返答は chat 欄へ streaming される', { prompt: z.string().describe('AI への指示文') }, async ({ prompt }) => {
                setAtom(chatAtom, (prev) => [...prev, { role: 'user', text: prompt }, { role: 'agent', text: '' }])
                setAtom(busyAtom, true)
                await stream.send({ prompt }, (u) =>
                        setAtom(chatAtom, (prev) =>
                                prev.map((m, i) =>
                                        i === prev.length - 1
                                                ? {
                                                          ...m,
                                                          text: u.items
                                                                  .map((it) => it.text)
                                                                  .filter(Boolean)
                                                                  .join('\n'),
                                                  }
                                                : m,
                                ),
                        ),
                )
                setAtom(busyAtom, false)
                return `chat sent: ${prompt}`
        })
export default ai
const captionOf = (turn: string, status: string): string => {
        if (status === 'draw') return '引き分け'
        if (status === 'o') return 'あなたの勝ち！'
        if (status === 'x') return 'Claude の勝ち！'
        if (turn === 'x') return 'Claude の番 (×)'
        return 'あなたの番 (○)'
}
const marks: Record<string, string> = { o: '○', x: '×' }
const submit = (e: any) => {
        e.preventDefault()
        const text = e.currentTarget.prompt.value.trim()
        e.currentTarget.prompt.value = ''
        if (text) void ai.send_chat({ prompt: text })
}
const Chat = () => {
        const chats = useAtomValue(chatAtom)
        const busy = useAtomValue(busyAtom)
        return (
                <div className="flex w-full max-w-md flex-col gap-3">
                        {chats.map((m, i) => (
                                <p key={i} className={`whitespace-pre-wrap rounded-xl border border-neutral-200 p-3 text-sm ${m.role === 'user' ? 'self-end bg-neutral-100' : 'self-start'}`}>
                                        {m.text}
                                </p>
                        ))}
                        <form onSubmit={submit} className="flex gap-2">
                                <input name="prompt" placeholder="Claude に話しかける (例: あなたの番だよ)" className="h-10 min-w-0 flex-1 rounded-lg border border-neutral-300 px-3" />
                                <button disabled={busy} className="h-10 cursor-pointer rounded-lg bg-neutral-900 px-4 text-white disabled:opacity-40">
                                        送信
                                </button>
                        </form>
                </div>
        )
}
const Game = () => {
        const { turn, status } = useClient(ai)
        return (
                <main className="flex min-h-dvh flex-col items-center gap-6 p-8">
                        <h1 className="text-2xl font-bold">マルバツゲーム vs Claude</h1>
                        <p className="text-lg font-bold">{captionOf(turn, status)}</p>
                        <div className="grid grid-cols-3">
                                {board().map((v, i) => (
                                        <button key={i} onClick={() => void ai.place_mark({ cell: i })} className="flex size-12 cursor-pointer items-center justify-center border border-neutral-300 text-2xl hover:bg-neutral-100">
                                                {marks[v] ?? ''}
                                        </button>
                                ))}
                        </div>
                        <button onClick={() => void ai.reset_board()} className="cursor-pointer rounded-lg border border-neutral-300 px-4 py-2 hover:bg-neutral-100">
                                はじめから
                        </button>
                        <Chat />
                </main>
        )
}
const me = async () => {
        const res = await fetch('/api/v1/me')
        return res.ok ? res.json() : null
}
const App = () => {
        const { data } = useSWRImmutable('me', me)
        if (!data)
                return (
                        <button onClick={() => void signIn()} className="mx-auto mt-[40dvh] block cursor-pointer rounded-lg bg-neutral-900 px-6 py-3 text-white">
                                Google でログインして対局する
                        </button>
                )
        return <Game />
}
if (typeof document !== 'undefined') createRoot(document.getElementById('root')!).render(<App />)
