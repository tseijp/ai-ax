import { initial, inCheck } from '../game'
import type { GameState } from '../game'
import type * as Y from 'yjs'
let doc: Y.Doc
export const bind = (d: Y.Doc) => (doc = d)
const tree = () => doc.getMap<any>('tree')
export const read = (): GameState => {
        const raw = tree().get('shogi')
        return raw ? JSON.parse(raw) : initial()
}
export const commit = (s: GameState, from: number) => {
        tree().set('from', from)
        tree().set('shogi', JSON.stringify(s))
        return s
}
export const lastFrom = (): number => tree().get('from') ?? -1
export const observe = (fn: () => void) => tree().observe(fn)
export const statusOf = (s: GameState) => {
        if (s.winner === 'sente') return '対局終了。先手(人間)の勝ち、あなた(後手)の負けです'
        if (s.winner === 'gote') return '対局終了。あなた(後手)の勝ちです'
        if (inCheck(s, s.turn)) return (s.turn === 'gote' ? 'あなた(後手)' : '先手') + 'の玉に王手がかかっています'
        return '対局中'
}
