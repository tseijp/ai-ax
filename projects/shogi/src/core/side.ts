import { data } from 'ai-ax/src/action'
import { inCheck } from '../game'
import type { GameState, Side } from '../game'
export const MARKS: Record<Side, string> = { sente: '▲', gote: '△' }
export const LABELS: Record<Side, string> = { sente: '先手', gote: '後手' }
export const other = (side: Side): Side => (side === 'sente' ? 'gote' : 'sente')
export const aiSide = (): Side => data().get('ai') ?? 'gote'
export const statusOf = (s: GameState) => {
        if (s.winner === aiSide()) return '対局終了。あなたの勝ちです'
        if (s.winner) return '対局終了。相手(人間)の勝ち、あなたの負けです'
        if (inCheck(s, s.turn)) return (s.turn === aiSide() ? 'あなた' : '相手') + 'の玉に王手がかかっています'
        return '対局中'
}
