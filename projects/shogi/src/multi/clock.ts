import { data } from 'ai-ax/src/action'
import { atom, setAtom } from '../core/share/atom'
import { read, commit } from '../core/tree'
import { other } from '../core/side'
import { onLeave } from '../room/sync'
import type { Side } from '../game'
export const clockAtom = atom<Record<Side, number> | null>(null)
export const mmss = (ms: number) => {
        const t = Math.max(0, Math.ceil(ms / 1000))
        return `${Math.floor(t / 60)}:${`${t % 60}`.padStart(2, '0')}`
}
export const ready = (limit: number) => {
        if (!data().get('clock')) reset(limit)
}
export const reset = (limit: number) => data().set('clock', { sente: limit, gote: limit, at: 0 })
export const punch = () => {
        const c = data().get('clock')
        if (!c) return
        const mover = other(read().turn)
        const spent = c.at ? Date.now() - c.at : 0
        data().set('clock', { ...c, [mover]: c[mover] - spent, at: Date.now() })
}
const tick = () => {
        const c = data().get('clock')
        const s = read()
        if (!c) return
        const left: Record<Side, number> = { sente: c.sente, gote: c.gote }
        if (c.at && !s.winner) left[s.turn] -= Date.now() - c.at
        setAtom(clockAtom, left)
        if (left[s.turn] > 0 || s.winner || !c.at) return
        commit({ ...s, winner: other(s.turn) }, -1)
}
export const watch = () => {
        const id = setInterval(tick, 200)
        onLeave(() => {
                clearInterval(id)
                setAtom(clockAtom, null)
        })
}
