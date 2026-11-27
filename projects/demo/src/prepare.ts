import { x } from 'ai-ax'
import { z } from 'zod'

export interface State {
        turn: string
        status: string
        [cell: number]: string
}

const cell = z.number().int().min(0).max(8).describe('マス番号 0-8 (0 が左上、右へ 1, 2、次の行が 3, 4, 5)')

const moved = (q: any, op: object) => [q.into(q.game(op), 2), q.load(q.reg('2.tree')), q.say(q.reg('2.text'))]

export default x<State>({ turn: 'o', status: '' }, { name: 'demo' })
        .machine('game', 'server')
        .machine('chat', 'client')
        .describe('マルバツゲーム。o が人間、x が AI。', (a: any) =>
                a
                        .prepare('get_tree', '盤面を返す。key 0..8 が盤面 ("" | "o" | "x")、turn は手番、status は勝敗 ("" | "o" | "x" | "draw")。操作前の観測用', (q: any) => [q.dump([''])])
                        .prepare('place_mark', '空いているマスへ現在の手番の印を置く。縦横斜めに 3 つ並ぶと勝敗が確定する', { cell }, (q: any, $: any) => [q.into(q.dump(['']), 1), ...moved(q, { type: 'place', cell: $.cell, tree: q.reg('1') })])
                        .prepare('reset_board', '盤面を初期化して新しい対局を始める (先手は人間の o)', (q: any) => moved(q, { type: 'reset' })),
        )
        .prepare('send_chat', 'ユーザーの画面の chat に prompt を送信し、AI との対局を進める', { prompt: z.string().describe('送信する prompt') }, (q: any, $: any) => [q.chat({ type: 'send', text: $.prompt })])
