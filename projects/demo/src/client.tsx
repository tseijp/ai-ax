import './style.css'
import { signIn } from '@hono/auth-js/react'
import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import useSWRImmutable from 'swr/immutable'
import { useAtomValue } from './utils/share/atom'
import { placeMark, resetBoard, sendChat } from './actions'
import { boot, busyAtom, captionOf, chatAtom, gameAtom, me } from './utils/game'
const marks: Record<string, string> = { o: '○', x: '×' }
const submit = (e: any) => {
        e.preventDefault()
        const text = e.currentTarget.prompt.value.trim()
        e.currentTarget.prompt.value = ''
        if (text) void sendChat({ prompt: text })
}
const Board = () => {
        const { board } = useAtomValue(gameAtom)
        return (
                <div className="grid grid-cols-3">
                        {board.map((v, i) => (
                                <button key={i} onClick={() => void placeMark({ cell: i })} className="flex size-12 cursor-pointer items-center justify-center border border-neutral-300 text-2xl hover:bg-neutral-100">
                                        {marks[v] ?? ''}
                                </button>
                        ))}
                </div>
        )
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
        const game = useAtomValue(gameAtom)
        useEffect(boot, [])
        return (
                <main className="flex min-h-dvh flex-col items-center gap-6 p-8">
                        <h1 className="text-2xl font-bold">マルバツゲーム vs Claude</h1>
                        <p className="text-lg font-bold">{captionOf(game)}</p>
                        <Board />
                        <button onClick={() => void resetBoard({})} className="cursor-pointer rounded-lg border border-neutral-300 px-4 py-2 hover:bg-neutral-100">
                                はじめから
                        </button>
                        <Chat />
                </main>
        )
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
