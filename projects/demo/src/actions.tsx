import { z } from 'zod'
import { action } from 'aiax/src/client/index'
import * as game from './utils/game'
export const getTree = action(game.getTree, 'both', {
        name: 'get_tree',
        description: '盤面を返す。board は 9 要素の配列 ("" | "o" | "x")、turn は手番、status は勝敗 ("" | "o" | "x" | "draw")。操作前の観測用',
})
export const placeMark = action<{ cell: number }, string>(game.placeMark, 'both', {
        name: 'place_mark',
        description: '空いているマスへ現在の手番の印を置く。o が人間、x が AI。縦横斜めに 3 つ並ぶと勝敗が確定する',
        input: { cell: z.number().min(0).max(8).describe('マス番号 0-8 (0 が左上、右へ 1, 2、次の行が 3, 4, 5)') },
})
export const resetBoard = action(game.resetBoard, 'both', {
        name: 'reset_board',
        description: '盤面を初期化して新しい対局を始める (先手は人間の o)',
})
export const sendChat = action<{ prompt: string }, string>(game.sendChat, 'client', {
        name: 'send_chat',
        description: 'AI (Claude) へ prompt を送り、MCP 経由で対局させる。返答は chat 欄へ streaming される',
        input: { prompt: z.string().describe('AI への指示文') },
})
