import { data } from 'ai-ax/src/action'
import { initial } from '../game'
import type { GameState } from '../game'
export const read = (): GameState => {
        const raw = data().get('shogi')
        return raw ? JSON.parse(raw) : initial()
}
export const commit = (s: GameState, from: number) => {
        data().set('from', from)
        data().set('shogi', JSON.stringify(s))
        return s
}
export const lastFrom = (): number => data().get('from') ?? -1
export const observe = (fn: () => void) => data().observe(fn)
