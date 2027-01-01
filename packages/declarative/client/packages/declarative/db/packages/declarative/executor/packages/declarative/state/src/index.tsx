import { COMPILER } from '@ai-ax/client-db-share'
import { createWire } from '@ai-ax/client-db-executor-state-wire'
import type { Col, Event, Input, Snap, State } from '@ai-ax/client-db-share'

const _PAPER = 35

const _ROWS = 30

const _HIDDEN = 'hidden'

const _LOST = '編集中の cell が無くなりました'

const _LAID = ['page', 'cols', 'drag', 'open', 'moved', 'at', 'far', 'ends', 'menu', 'look', 'keep', 'fields', 'top', 'skip', 'from', 'above', 'tail', 'first', 'last', 'tall', 'shown', 'base'] as const

export const createState = ({ doc, id, base = '列', hidden = [], send }: Input) => {
        const _wire = createWire(send)
        const _view = doc.getMap<any[]>('view')
        const _listeners = new Set<() => void>()
        let _state: State = { page: '', top: 1, skip: 0, left: 0, wide: _PAPER, tall: _ROWS, at: null, far: null, ends: null, seat: null, keep: null, edit: null, drag: null, menu: null, look: { by: '', desc: false, equal: null, search: '', shown: [] }, asked: null, want: '', got: '', result: null, note: '', moved: [] }
        let _snap = {} as Snap
        let _seen = {} as Pick<Snap, 'styles' | 'marks' | 'fields' | 'rows' | 'head' | 'last' | 'above' | 'tail' | 'first' | 'shown' | 'from'>
        let _late: Event[] = []
        let _ends: any = null
        const _list = (name: string) => {
                const _rows: any[][] = []
                for (let slot = 0; _view.has(`${name}/${slot}`); slot++) _rows.push(_view.get(`${name}/${slot}`)!)
                return _rows
        }
        const _window = () => {
                const _styles = Object.fromEntries(_list(`${id}/styles`).map(([row, col, name, value]) => [`${row}/${col}/${name}`, value]))
                const _marks: Record<string, any[][]> = {}
                const [_page = '', _from = 0] = _view.get(`${id}/page/0`) ?? []
                const [_tail, _above] = [_list(`${id}/last`).map(([row]) => row), _list(`${id}/above`)]
                const [_head = [], ..._rows] = _list(`${id}/rows`)
                const _fields = _list(`${id}/cols`).map(([name, width, kind]): Col => [name, Number(width), kind ?? 'text'])
                _list(`${id}/marks`).forEach(([row, col, ...mark]) => (_marks[`${row}/${col}`] ??= []).push(mark))
                return { styles: _styles, marks: _marks, fields: _fields, rows: _rows, head: _head.slice(1), last: _tail[0] ?? 0, tail: _tail, first: _above[0]?.[1] ?? _rows[0]?.[0] ?? 1, above: _above.map(([row]) => row), shown: _page, from: _from }
        }
        let _found = _window()
        const _render = () => {
                _seen = _found.shown === '' && _seen.shown === _state.page ? _seen : _found
                _late = _found.shown === '' ? _late : []
                const _open = _seen.fields.filter(([name, , kind]) => kind !== _HIDDEN && !hidden.includes(name))
                const _picked = _open.filter(([name]) => _state.look.shown.includes(name))
                const _tree = {
                        ..._state,
                        id,
                        base,
                        open: [..._late, ..._wire.open()],
                        ..._seen,
                        count: _seen.rows.length,
                        shown: _found.shown,
                        cols: _picked.length ? _picked : _open,
                        pages: _list('pages').map(([name]) => name),
                        meta: Object.fromEntries(_list('meta')),
                }
                const _held = Object.fromEntries(_LAID.map((key) => [key, _tree[key]]))
                const _laid = COMPILER.seen('laid', { ..._held, edit: _tree.edit && { row: _tree.edit.row }, rows: _tree.at || _tree.menu ? _tree.rows.map(([row]) => [row]) : [] })
                _state = { ..._state, at: _laid.at, far: _laid.far, menu: _laid.menu, keep: _laid.keep }
                _snap = { ..._tree, ..._laid }
                _listeners.forEach((listener) => listener())
        }
        const patch = (next: Partial<State>) => {
                _state = { ..._state, ...next }
                _render()
        }
        _view.observe(({ keysChanged }) => {
                const _fresh = [...keysChanged].filter((key) => key.startsWith('moved/') && _view.has(key)).map((key) => _view.get(key)!)
                _found = _window()
                if (_seen.shown) _state = { ..._state, moved: [..._state.moved, ..._fresh.sort(([a], [b]) => a - b).map(([, moves]) => moves)] }
                _render()
        })
        _render()
        return {
                patch,
                snap: () => _snap,
                send(op: Event, key: string | null, value: any) {
                        const _filled = (it: Event) => (it.row === 'ends' ? { ...it, row: _ends?.[0]?.[0] ?? _ends?.[0] } : it)
                        const _ended = (result: any) => void (key === 'ends' && (_ends = result))
                        const _done = (result: any) => (_ended(result), _snap.shown === '' && _late.push(op), patch(key ? { [key]: value ?? result } : (value ?? {})), result)
                        const _fail = (error: any) => (_ended(null), patch(key === 'ends' ? { note: '', ends: null } : { note: '' }), op.type !== 'window' && patch({ note: op.type === 'cell' && /^no (col|page|row)/.test(error?.message) ? `${_LOST}: ${op.text}` : String(error?.message ?? error) }), null)
                        const _made = _wire.send(op, _filled).then(_done, _fail)
                        if (op.type !== 'window') _render()
                        return _made
                },
                subscribe(listener: () => void) {
                        _listeners.add(listener)
                        return () => void _listeners.delete(listener)
                },
                idle: _wire.idle,
                sent: _wire.sent,
        }
}
