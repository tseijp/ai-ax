import './style.css'
import { signIn } from '@hono/auth-js/react'
import { createRoot } from 'react-dom/client'
import useSWRImmutable from 'swr/immutable'
import { useAtomValue, useClient } from 'ai-ax/src/react'
import { ai, board, busyAtom, chatAtom, play } from './action'
import { client } from 'ai-ax/client'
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
        const { turn, status } = useClient(client(ai))
        return (
                <main className="flex min-h-dvh flex-col items-center gap-6 p-8">
                        <h1 className="text-2xl font-bold">マルバツゲーム vs Claude</h1>
                        <p className="text-lg font-bold">{captionOf(turn, status)}</p>
                        <div className="grid grid-cols-3">
                                {board().map((v, i) => (
                                        <button key={i} onClick={() => void play(i)} className="flex size-12 cursor-pointer items-center justify-center border border-neutral-300 text-2xl hover:bg-neutral-100">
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
createRoot(document.getElementById('root')!).render(<App />)
