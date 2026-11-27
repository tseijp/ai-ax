import { HIDDEN, PAPER, ROWS } from '@ai-ax/client-db-share'
import { createWire } from '@ai-ax/client-db-executor-state-wire'
import type { Col, Event, Input, Snap, State } from '@ai-ax/client-db-share'

export const createState = ({ doc, id, send }: Input) => {
        const _wire = createWire(send)
        const _view = doc.getMap<any[]>('view')
        const _listeners = new Set<() => void>()
        let _state: State = { page: '', top: 1, skip: 0, left: 0, wide: PAPER, tall: ROWS, sel: null, edit: null, drag: null, menu: null, look: { by: '', desc: false, equal: null, search: '', shown: [] }, asked: null, want: '', got: '', result: null, note: '' }
        let _snap = {} as Snap
        const _list = (name: string) => {
                const rows: any[][] = []
                for (let slot = 0; _view.has(`${name}/${slot}`); slot++) rows.push(_view.get(`${name}/${slot}`)!)
                return rows
        }
        const _render = () => {
                const styles = Object.fromEntries(_list(`${id}/styles`).map(([row, col, name, value]) => [`${row}/${col}/${name}`, value]))
                const marks: Record<string, any[][]> = {}
                const [head = [], ...rows] = _list(`${id}/rows`)
                const fields = _list(`${id}/cols`).map(([name, width, kind]): Col => [name, Number(width), kind ?? 'text'])
                const { shown } = _state.look
                _list(`${id}/marks`).forEach(([row, col, ...mark]) => (marks[`${row}/${col}`] ??= []).push(mark))
                _snap = {
                        ..._state,
                        id,
                        styles,
                        marks,
                        fields,
                        rows,
                        head: head.slice(1),
                        cols: fields.filter(([name, , kind]) => kind !== HIDDEN && (shown.length === 0 || shown.includes(name))),
                        pages: _list('pages').map(([name]) => name),
                        meta: Object.fromEntries(_list('meta')),
                        last: _list(`${id}/last`)[0]?.[0] ?? 0,
                        shown: _list(`${id}/page`)[0]?.[0] ?? '',
                }
                _listeners.forEach((listener) => listener())
        }
        const patch = (next: Partial<State>) => {
                _state = { ..._state, ...next }
                _render()
        }
        _view.observe(_render)
        _render()
        return {
                patch,
                snap: () => _snap,
                send(op: Event, key: string | null, value: any) {
                        const done = (result: any) => patch(key ? { [key]: value ?? result } : {})
                        const fail = (error: any) => patch({ note: String(error?.message ?? error) })
                        void _wire.send(op).then(done, fail)
                },
                subscribe(listener: () => void) {
                        _listeners.add(listener)
                        return () => void _listeners.delete(listener)
                },
                idle: _wire.idle,
                sent: _wire.sent,
        }
}
