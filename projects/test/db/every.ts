import { createDesk, plain, start } from './utils/desk.ts'

const PARTS = 100

const ROWS = { none: [], one: [['a1', 'x', '1', '']], many: [['a1', 'x', '1', ''], ['a2', 'y', '', '12'], ['a3', 'x', '3', '']] }

const LOOK = { type: 'look', by: '', desc: false, equal: null, search: '', shown: [] }

const LOOKS: Record<string, [look: any, isSeen: (row: any[]) => boolean]> = {
        flat: [LOOK, () => true],
        sorted: [{ ...LOOK, by: 'a', desc: true }, () => true],
        empty: [{ ...LOOK, search: 'zz' }, () => false],
        found: [{ ...LOOK, search: 'a1' }, ([, a]) => a === 'a1'],
        lane: [{ ...LOOK, equal: ['b', 'x'] }, ([, , b]) => b === 'x'],
        row: [{ ...LOOK, equal: ['_id', '1'] }, ([id]) => id === 1],
}

const key = (name: string, more: object = {}) => ({ type: 'key', key: name, now: '2026-01-02T03:04', ...more })

const pick = (slot: number, index: number, more: object = {}) => ({ type: 'pick', slot, index, ...more })

const menu = (kind: string, slot: number, index: number) => ({ type: 'menu', kind, slot, index, x: 0, y: 0 })

const [CELL, END] = [pick(0, 1), key('ArrowDown', { meta: true })]

const PICKS: Record<string, object[]> = {
        nothing: [],
        cell: [CELL],
        last: [CELL, END],
        next: [CELL, END, key('ArrowDown')],
        more: [CELL, key('End'), key('ArrowRight')],
        head: [pick(-1, 1)],
        col: [CELL, key(' ', { meta: true })],
        row: [CELL, key(' ', { shift: true })],
        page: [CELL, key('a', { meta: true })],
        area: [pick(0, 0), pick(1, 1, { reach: true })],
        wide: [pick(0, 0), key('ArrowRight', { shift: true })],
        'menu col': [menu('col', -1, 1)],
        'menu head': [menu('head', -1, 1)],
        'menu row': [menu('row', 0, -1)],
        'menu cell': [menu('cell', 0, 1)],
}

const kinds = (type: string, all: string[], more: object = {}) => all.map((kind): [string, object[]] => [`${type} ${kind} ${Object.values(more).join(' ')}`.trim(), [{ type, kind, ...more }]])

const DEEDS: [name: string, events: object[]][] = [
        ...['wipe', 'cut', 'copy'].flatMap((type) => kinds(type, ['cell', 'row', 'col'])),
        ...['clear', 'down', 'right', 'spread'].flatMap((type) => kinds(type, ['cell'])),
        ...['before', 'after'].flatMap((side) => kinds('insert', ['row', 'col'], { side })),
        ...['remove', 'add'].flatMap((type) => kinds(type, ['row', 'col'])),
        ...kinds('add', ['col'], { as: 'date' }),
        ...['q', 'q\tw', 'q\nw', 'q\tw\ne\tr', 'q\tw\te\tr\tt\ty', ''].map((text): [string, object[]] => [`paste ${plain(text)}`, [{ type: 'paste', text, looks: null }]]),
        ...[[], [key('Escape')], [key('Enter')], [key('Tab')], [key('Enter', { meta: true })]].map((rest): [string, object[]] => [`type ${rest.map((it) => it.key).join()}`, [key('q'), ...rest]]),
        ...[[key('Enter', { shift: true }), key('Enter'), key('Tab')], [key('Enter', { soft: true }), key('Tab')], [{ type: 'size', wide: 40, tall: 40 }, key('Enter')], [{ type: 'select', text: 'q', start: 0, stop: 0 }, key('Enter', { alt: true }), { type: 'select', text: 'z', start: 1, stop: 1 }, key('Enter', { meta: true })]].map((rest, at): [string, object[]] => [`edit ${['line', 'soft', 'size', 'select'][at]}`, [key('q'), ...rest]]),
        ...['Enter', 'F2', 'F4', 'Tab', 'Delete', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', 'Escape'].map((it): [string, object[]] => [`key ${it}`, [key(it)]]),
        ...['a', ' ', 'c', 'x', 'd', 'r', 'Enter', 'b', 'i', 'u', ';', ':', '\\'].map((it): [string, object[]] => [`meta ${it}`, [key(it, { meta: true })]]),
        ...['=', '≠'].map((it): [string, object[]] => [`alt ${it}`, [key(it, { meta: true, alt: true })]]),
        ['bold', [{ type: 'mark', name: 'bold', value: '1' }]],
        ...['#ff0000', null].map((value): [string, object[]] => [`paint ${value}`, [{ type: 'paint', name: 'fill', value }]]),
]

const CASES = Object.keys(ROWS).flatMap((size) => Object.keys(LOOKS).flatMap((look) => Object.keys(PICKS).flatMap((at) => DEEDS.map((deed) => [size, look, at, ...deed] as const))))

const ALL = [...CASES.map((one) => [[] as string[], ...one] as const), ...CASES.filter(([size, look]) => size === 'many' && look === 'flat').map((one) => [['d'], ...one] as const)]

export const sim = ({ title }: { title: string }) => {
        let [desk, region]: [ReturnType<typeof createDesk>, any] = [{} as any, null]
        const t = start(title, { tab: () => ({ apply: desk.apply, nap: desk.nap }) })
        const check = (axis: string, isKept: boolean, seen: () => any) => t.check(axis, isKept, undefined, isKept || seen())
        const played = async ([hidden, size, look, at, name, events]: (typeof ALL)[number]) => {
                const query = (text: string) => desk.run({ type: 'query', text })
                const drawn = async () => {
                        const cols = ['_id', ...desk.snap().fields.map(([col]) => col)]
                        const rows: any[][] = await query(`select ${cols.map((col) => `"${col}"`).join(', ')} from p order by "_id"`)
                        return { cols, rows, looks: [await query(`select * from _style where "name" <> 'order' order by 1, 2, 3, 4`), await query('select * from _mark order by 1, 2, 3, 4, 5')] }
                }
                const [view, isSeen] = LOOKS[look]
                const spaced = (all: object[]) => all.flatMap((event) => [event, null])
                await desk.open(ROWS[size as keyof typeof ROWS])
                await desk.act('look', view)
                await desk.act(at, ...spaced(PICKS[at]))
                const was = await drawn()
                await desk.act(name, ...spaced(events))
                const now = await drawn()
                const both = was.cols.slice(1).filter((col) => now.cols.includes(col))
                const bodyOf = ({ cols }: typeof was, row: any[]) => plain(both.map((col) => row[cols.indexOf(col)]))
                const bodies = now.rows.map((row) => bodyOf(now, row))
                const lost = was.rows.filter((row) => !isSeen(row) && !bodies.includes(bodyOf(was, row)))
                check('taken', !desk.snap().note, () => desk.snap().note)
                check('aside', !desk.snap().cols.some(([col]) => hidden.includes(col)), () => desk.snap().cols)
                check('hidden', lost.length === 0, () => lost)
                if (plain(was) === plain(now)) return
                await desk.act('undo', { type: 'undo' })
                const back = await drawn()
                check('undo', plain(back) === plain(was), () => ['undo', was, back])
                await desk.act('redo', { type: 'redo' })
                const again = await drawn()
                check('undo', plain(again) === plain(now), () => ['redo', now, again])
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        for (const one of ALL.filter((_, at) => at % PARTS === seed % PARTS)) {
                                const node = t.node('tab', 'tab')
                                desk = createDesk(() => 1, node, check, t.browser().clip, one[0])
                                await node.boot()
                                t.note(one.slice(0, 5).join(' / '))
                                await played(one)
                                await node.kill()
                        }
                },
                done: () => t.done(region),
        }
}
