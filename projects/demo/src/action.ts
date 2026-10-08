import { z } from 'zod'
import { x } from 'ai-ax/src'
import { createStream } from 'ai-ax/src/client/chat'
import { atom, setAtom } from 'ai-ax/src/client/react'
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
const stream = createStream()
export const board = (): string[] => Array.from({ length: 9 }, (_, i) => ai[i] ?? '')
export const chatAtom = atom<{ role: string; text: string }[]>([])
export const busyAtom = atom(false)
interface State {
        turn: string
        status: string
        [cell: number]: string
}
export const ai = x<State>({ turn: 'o', status: '' }, { name: 'demo', apiKey: (env: any) => env.ANTHROPIC_API_KEY, tree: '盤面を返す。key 0..8 が盤面 ("" | "o" | "x")、turn は手番、status は勝敗 ("" | "o" | "x" | "draw")。操作前の観測用', own: ({ sub }) => sub })
        .describe('マルバツゲーム。o が人間、x が AI。', (a) =>
                a
                        .action('place_mark', '空いているマスへ現在の手番の印を置く。縦横斜めに 3 つ並ぶと勝敗が確定する', { cell: z.number().min(0).max(8).describe('マス番号 0-8 (0 が左上、右へ 1, 2、次の行が 3, 4, 5)') }, async ({ cell }) => {
                                if (ai.status) return `finished: ${ai.status}`
                                if (ai[cell]) return `taken: ${cell}`
                                ai[cell] = ai.turn
                                ai.turn = ai.turn === 'o' ? 'x' : 'o'
                                const win = winnerOf(board())
                                if (win) ai.status = win
                                return `placed at ${cell}${win ? ` / result: ${win}` : ''}`
                        })
                        .action('reset_board', '盤面を初期化して新しい対局を始める (先手は人間の o)', async () => {
                                ai.wipe('')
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
                                                                  .map((it: { text: string }) => it.text)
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
export const play = async (cell: number) => {
        if (busyAtom.value || ai.turn !== 'o') return
        await ai.place_mark({ cell })
        if (ai.status || (ai.turn as string) !== 'x') return
        void ai.send_chat({ prompt: 'あなたの番だよ' })
}
export default ai
