import type { GameState, Piece } from '../game'
import type { PieceType } from '../const'
export const CHARS: Record<PieceType, string> = { FU: '歩', KY: '香', KE: '桂', GI: '銀', KI: '金', KA: '角', HI: '飛', OU: '玉' }
export const PROMO: Record<string, string> = { FU: 'と', KY: '杏', KE: '圭', GI: '全', KA: '馬', HI: '龍' }
export const NAMES: Record<string, PieceType> = { 歩: 'FU', 香: 'KY', 桂: 'KE', 銀: 'GI', 金: 'KI', 角: 'KA', 飛: 'HI' }
const KAN = ['一', '二', '三', '四', '五', '六', '七', '八', '九']
export const cellOf = (file: number, rank: number) => (rank - 1) * 9 + (9 - file)
export const fileOf = (i: number) => 9 - (i % 9)
export const rankOf = (i: number) => Math.floor(i / 9) + 1
export const nameCell = (i: number) => `${fileOf(i)}${KAN[rankOf(i) - 1]}`
export const charOf = (p: Piece) => (p.promoted ? PROMO[p.type] : CHARS[p.type])
export const tokenOf = (p: Piece | null) => {
        if (!p) return ' ・'
        return (p.side === 'gote' ? 'v' : ' ') + charOf(p)
}
export const renderRows = (s: GameState) => {
        const rows = []
        for (let z = 0; z < 9; z++) rows.push(`${KAN[z]}段|` + s.board.slice(z * 9, z * 9 + 9).map(tokenOf).join(''))
        return rows
}
export const renderHand = (list: PieceType[]) => {
        const counts: Record<string, number> = {}
        list.forEach((t) => (counts[t] = (counts[t] ?? 0) + 1))
        const parts = Object.keys(counts).map((t) => CHARS[t as PieceType] + (counts[t] > 1 ? counts[t] : ''))
        return parts.length ? parts.join(' ') : 'なし'
}
