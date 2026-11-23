import { createWire } from '@ai-ax/client-db-executer-state-wire'
import type { Event, Input, Snap, State } from '@ai-ax/client-db-share'

export const createState = ({ doc, id, send }: Input) => {
        const _wire = createWire(send)
        const _view = doc.getMap<any[]>('view')
        const _listeners = new Set<() => void>()
        let _state: State = { page: '', top: 1, sel: null, edit: null, result: null, note: '' }
        let _snap = {} as Snap
        const _list = (name: string) => {
                const rows: any[][] = []
                for (let slot = 0; _view.has(`${name}/${slot}`); slot++) rows.push(_view.get(`${name}/${slot}`)!)
                return rows
        }
        const _render = () => {
                const styles = Object.fromEntries(_list(`${id}/styles`).map(([row, col, name, value]) => [`${row}/${col}/${name}`, value]))
                const marks: Record<string, any[][]> = {}
                _list(`${id}/marks`).forEach(([row, col, ...mark]) => (marks[`${row}/${col}`] ??= []).push(mark))
                _snap = {
                        ..._state,
                        id,
                        styles,
                        marks,
                        pages: _list('pages').map(([name]) => name),
                        meta: Object.fromEntries(_list('meta')),
                        cols: _list(`${id}/cols`).map(([name, width, kind]) => [name, Number(width), kind ?? 'text']),
                        rows: _list(`${id}/rows`),
                        last: _list(`${id}/last`)[0]?.[0] ?? 0,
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
                send(op: Event, key: string | null) {
                        const done = (value: any) => patch(key ? { [key]: value } : {})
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
