import './style.css'
import { createRoot } from 'react-dom/client'
import { client } from 'ai-ax/client'
import { Chat, chat, connect, useSnap } from 'ai-ax/client/ui'
import ai from './prepare'
import type { Talk } from 'ai-ax/client/ui'

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8]

const MARKS: Record<string, string> = { o: '○', x: '×' }

const YOURS = 'あなたの番だよ'

const SENDS: Record<string, string> = { mic: '音声', listen: '聞き取り中', send: '送信', busy: '停止' }

const DECK = [
        { name: 'turn', label: YOURS, desc: 'Claude に次の手を打たせる', prompt: YOURS, isStarter: true, hint: 0 },
        { name: 'reset', label: 'はじめから', desc: '盤面を初期化する', prompt: '盤面を初期化して' },
]

const captionOf = (turn: string, status: string): string => {
        if (status === 'draw') return '引き分け'
        if (status === 'o') return 'あなたの勝ち！'
        if (status === 'x') return 'Claude の勝ち！'
        return turn === 'x' ? 'Claude の番 (×)' : 'あなたの番 (○)'
}

const play = async (cell: number) => {
        if (ai.turn !== 'o' || ai.status) return
        await ai.place_mark({ cell })
        if (ai.turn !== 'x' || ai.status) return
        chat.dispatch({ type: 'open' })
        chat.dispatch({ type: 'send', text: YOURS })
}

const Turn = ({ turn }: { turn: Talk }) => <p className={`whitespace-pre-wrap rounded-xl border border-neutral-200 p-3 text-sm ${turn.role === 'user' ? 'self-end bg-neutral-100' : 'self-start'}`}>{turn.text}</p>

const Panel = () => (
        <Chat className="fixed bottom-6 right-6 z-50 flex h-[480px] w-[360px] max-w-[calc(100vw-24px)] flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-lg">
                <Chat.Head className="flex shrink-0 items-center justify-between px-1">
                        <span className="font-bold">Claude</span>
                        <Chat.Close className="flex size-7 cursor-pointer items-center justify-center rounded-full hover:bg-neutral-100">×</Chat.Close>
                </Chat.Head>
                <Chat.Main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-1">
                        <Chat.Hello className="flex h-full flex-col items-center justify-center text-center text-sm text-neutral-500">盤面をクリックするか、Claude に話しかける</Chat.Hello>
                        <Chat.Talk>{(turn) => <Turn turn={turn} />}</Chat.Talk>
                        <Chat.Typing className="w-fit rounded-lg border border-neutral-200 px-2 py-1 text-sm text-neutral-500">考え中…</Chat.Typing>
                </Chat.Main>
                <Chat.Foot className="flex shrink-0 items-end gap-2 rounded-xl border border-neutral-300 p-2">
                        <Chat.Input className="min-w-0 flex-1 resize-none bg-transparent text-sm outline-none">{`Claude に話しかける (例: ${YOURS})`}</Chat.Input>
                        <Chat.Send className="h-8 shrink-0 cursor-pointer rounded-lg bg-neutral-900 px-3 text-sm text-white">{(state: string) => SENDS[state]}</Chat.Send>
                </Chat.Foot>
        </Chat>
)

const App = () => {
        const snap = useSnap()
        return (
                <main className="flex min-h-dvh flex-col items-center gap-6 p-8">
                        <h1 className="text-2xl font-bold">マルバツゲーム vs Claude</h1>
                        <p className="text-lg font-bold">{captionOf(snap.turn, snap.status)}</p>
                        <div className="grid grid-cols-3">
                                {CELLS.map((cell) => (
                                        <button key={cell} onClick={() => void play(cell)} className="flex size-12 cursor-pointer items-center justify-center border border-neutral-300 text-2xl hover:bg-neutral-100">
                                                {MARKS[snap[cell]] ?? ''}
                                        </button>
                                ))}
                        </div>
                        <div className="flex gap-3">
                                <button onClick={() => void ai.reset_board()} className="cursor-pointer rounded-lg border border-neutral-300 px-4 py-2 hover:bg-neutral-100">
                                        はじめから
                                </button>
                                <Chat.Button className="cursor-pointer rounded-lg bg-neutral-900 px-4 py-2 text-white">Claude と話す</Chat.Button>
                        </div>
                        <Panel />
                </main>
        )
}

connect(ai)

ai.attach('chat', (event: any) => chat.dispatch(event))

chat.dispatch({ type: 'boot', deck: DECK, store: {} })

client(ai)

createRoot(document.getElementById('root')!).render(<App />)
