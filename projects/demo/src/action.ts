import { z } from 'zod'
import { x } from 'ai-ax/src'
import { createStream } from 'ai-ax/src/client'
import { atom, setAtom } from 'ai-ax/src/react'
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
export const board = (): string[] => Array.from({ length: 9 }, (_, i) => ai.data().get(`board/${i}`) ?? '')
export const chatAtom = atom<{ role: string; text: string }[]>([])
export const busyAtom = atom(false)
export const ai = x({ turn: 'o', status: '' }, { name: 'demo', tree: '盤面を返す。board/0..8 が盤面 ("" | "o" | "x")、turn は手番、status は勝敗 ("" | "o" | "x" | "draw")。操作前の観測用', own: ({ sub }) => sub })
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
