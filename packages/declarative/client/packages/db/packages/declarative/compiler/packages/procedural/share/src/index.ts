import { ins } from '@ai-ax/share'
import { BUFFER, HIDDEN, OP, SPARE, namesOf, spanOf } from '@ai-ax/client-db-share'
import type { Code } from '@ai-ax/share'
import type { Event, Snap, State } from '@ai-ax/client-db-share'

export const IDLE = { sel: null, edit: null, menu: null }

export const state = (patch: Partial<State>): Code => ins(OP.state, patch)

export const send = (op: Event, key: string | null = null, value: any = null): Code => ins(OP.send, [op, key, value])

export const clip = (text: string): Code => ins(OP.clip, text)

export const after = (patch: Partial<State>): Code => ins(OP.after, patch)

export const wantOf = (snap: Snap): Event | null => {
        const { id, page, look, left, wide, tall, top, skip } = snap
        const isKnown = snap.shown === page
        const need = isKnown ? namesOf(snap.cols, spanOf(snap, left, wide)) : []
        const isCovered = need.every((name) => snap.head.includes(name))
        const cols = !isKnown ? null : isCovered ? snap.asked : namesOf(snap.cols, spanOf(snap, left - SPARE, wide + SPARE * 2))
        const scan = isKnown ? snap.fields.filter(([, , kind]) => kind !== HIDDEN).map(([name]) => name) : []
        const by = isKnown && snap.fields.some(([name]) => name === look.by) ? look.by : '_id'
        const equal = isKnown && look.equal && snap.fields.some(([name]) => name === look.equal![0]) ? look.equal : null
        const num = snap.fields.find(([name]) => name === by)?.[2] === 'number'
        if (!page) return null
        return { type: 'window', id, page, top, skip, size: Math.min(200, tall + BUFFER), first: Math.min(200, wide + SPARE), cols, scan, by, desc: look.desc, num, equal, search: look.search }
}
