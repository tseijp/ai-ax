import { atom, setAtom } from '../core/share/atom'
import type { GameState, Side } from '../game'
export type Mode = 'solo' | 'agent' | 'versus'
export interface Play {
        side: () => Side | 'both' | ''
        after: (kifu: string) => void
}
export const modeAtom = atom<Mode>('solo')
export const matchAtom = atom('')
export let epoch = 0
export let play: Play = { side: () => 'both', after: () => {} }
export const setPlay = (mode: Mode, next: Play) => {
        epoch++
        play = next
        setAtom(modeAtom, mode)
}
export const actor = (s: GameState): Side | '' => {
        const side = play.side()
        return side === 'both' ? s.turn : side
}
