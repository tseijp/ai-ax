import { toRows } from '@ai-ax/client-db-compiler-parse-csv'
import type { Event, Snap } from '@ai-ax/client-db-share'

const _ARROWS: Record<string, [dx: number, dy: number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }

const _META: Record<string, Event> = { z: { type: 'undo' }, y: { type: 'redo' }, c: { type: 'copy', kind: 'cell' }, x: { type: 'cut', kind: 'cell' }, b: { type: 'mark', name: 'bold' }, i: { type: 'mark', name: 'italic' }, u: { type: 'mark', name: 'underline' } }

const _key = ({ key, shift, meta, composing }: Event, snap: Snap): Event | null => {
        const lower = key.toLowerCase()
        const isChar = key.length === 1 && !meta
        if (composing) return null
        if (snap.edit && key === 'Enter') return { type: 'commit', dx: 0, dy: 1 }
        if (snap.edit && key === 'Tab') return { type: 'commit', dx: shift ? -1 : 1, dy: 0 }
        if (snap.edit && key === 'Escape') return { type: 'cancel' }
        if (snap.edit) return null
        if (meta && lower === 'z' && shift) return { type: 'redo' }
        if (meta && Object.hasOwn(_META, lower)) return _META[lower]
        if (meta) return null
        if (snap.menu && key === 'Escape') return { type: 'close' }
        if (key === 'Escape') return { type: 'leave' }
        if (_ARROWS[key]) return { type: 'move', dx: _ARROWS[key][0], dy: _ARROWS[key][1] }
        if (key === 'Tab') return { type: 'move', dx: shift ? -1 : 1, dy: 0 }
        if (key === 'Enter' || key === 'F2') return { type: 'edit' }
        if (key === 'Delete' || key === 'Backspace') return { type: 'clear' }
        if (isChar) return { type: 'edit', text: key }
        return null
}

const _wheel = ({ dx = 0, dy = 0 }: Event): Event => (Math.abs(dx) > Math.abs(dy) ? { type: 'slide', dx: Math.sign(dx) * 3 } : { type: 'scroll', dy: Math.sign(dy) * 3 })

const _press = ({ isCell }: Event): Event | null => (isCell ? null : { type: 'leave' })

// @MEMO tap の moved (指で scroll した後) を無視しないこと。外すと SP で table を scroll し終えた指を離したときに popup が開く
const _tap = ({ kind, slot, index, box, moved }: Event, snap: Snap): Event | null => {
        const isRow = kind === 'row'
        if (moved || (isRow && !snap.rows[slot])) return null
        return { type: 'menu', kind, slot, index, x: isRow ? box[2] : box[0], y: isRow ? box[1] : box[3] }
}

const _file = ({ name, text }: Event): Event => {
        const [names = [], ...rows] = toRows(text)
        return { type: 'load', name: name.replace(/\.[^.]+$/, ''), names, rows }
}

const _PARSERS: Record<string, (event: Event, snap: Snap) => Event | null> = { key: _key, wheel: _wheel, press: _press, tap: _tap, file: _file, bold: () => ({ type: 'mark', name: 'bold' }), fill: ({ value }) => ({ type: 'paint', name: 'fill', value }) }

export const parse = (event: Event, snap: Snap): Event | null => {
        if (!Object.hasOwn(_PARSERS, event.type)) return event
        return _PARSERS[event.type](event, snap)
}
