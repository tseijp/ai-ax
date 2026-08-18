import { z } from 'zod'
import { action } from 'aiax/src/action'
import * as acts from './utils/acts'
import * as chat from './utils/chat'
const file = z.number().min(1).max(9).describe('筋 (1-9)。先手から見て右端が 1、左端が 9')
const rank = z.number().min(1).max(9).describe('段 (1-9)。後手陣の最奥が 1、先手陣の最奥が 9')
export const getBoard = action(acts.getBoard, 'both', {
        name: 'get_board',
        description: '盤面を観測する。board は一段目から九段目の 9 行、各行は 9筋から 1筋 の順。v 付きが後手(あなた)の駒、と杏圭全馬龍 は成駒。着手前に必ず呼ぶこと',
})
export const getMoves = action<{ file: number; rank: number }, any>(acts.getMoves, 'both', {
        name: 'get_moves',
        description: '指定マスの駒の合法な移動先一覧を返す。promote が must なら強制成り、can なら成り選択可',
        input: { file, rank },
})
export const aiMove = action<any, any>(acts.aiMove, 'both', {
        name: 'ai_move',
        description: '後手(あなた)の盤上の駒を動かす。合法手のみ受理され、違反時は error と legal が返る。promote true で成る',
        input: { from_file: file, from_rank: rank, to_file: file, to_rank: rank, promote: z.boolean().optional().describe('成るなら true') },
})
export const aiDrop = action<any, any>(acts.aiDrop, 'both', {
        name: 'ai_drop',
        description: '後手(あなた)の持ち駒を盤へ打つ。二歩・行き所のない駒・打ち歩詰めは拒否される',
        input: { piece: z.enum(['歩', '香', '桂', '銀', '金', '角', '飛']).describe('打つ駒'), to_file: file, to_rank: rank },
})
export const resetGame = action(acts.resetGame, 'both', {
        name: 'reset_game',
        description: '盤面を初期化して新しい対局を始める (先手は人間、後手は AI)',
})
export const sendChat = action<{ prompt: string }, string>(chat.sendChat, 'client', {
        name: 'send_chat',
        description: 'AI (Claude) へ prompt を送り、MCP 経由で対局させる。返答は字幕へ streaming される',
        input: { prompt: z.string().describe('AI への伝言') },
})
