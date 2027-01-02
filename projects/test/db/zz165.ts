import { createDesk, plain, start } from './utils/desk.ts'
import { NEXT, areaOf, boundsOf, inked, inkOf, laid, looksOf, painted, pasted, put, sheetOf, stepped, textOf } from './utils/model.ts'
import type { Key, Shift, Table } from './utils/model.ts'

const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End']

const TEXTS = ['x', '予定', 'a\tb', '"q"', '12', 'line\nline', '2026/9/1', '2026/10/1', '']

const LOOKS = [{ by: '', desc: false, search: '' }, { by: 'a', desc: false, search: '' }, { by: 'b', desc: true, search: '' }, { by: '', desc: false, search: '1' }]

const FLOW = ['key', 'key', 'key', 'key', 'click', 'click', 'wheel', 'type', 'type', 'ink', 'ink', 'copy', 'wipe', 'paste', 'down', 'across', 'undo', 'look', 'shown', 'whole', 'menu', 'menu', 'name', 'title', 'blank', 'race', 'held', 'long']

const wedged = <T>(all: T[], at: number, more: T[], gone = 0) => [...all.slice(0, at), ...more, ...all.slice(at + gone)]

const gap = (want: Table, seen: Table) => [want.cols, seen.cols, want.rows.length, seen.rows.length, want.ids.filter((id, at) => id !== seen.ids[at]).slice(0, 4), want.rows.flatMap((row, at) => row.flatMap((text, col) => (text === seen.rows[at]?.[col] ? [] : [[want.ids[at], col, text, seen.rows[at]?.[col]]]))).slice(0, 4)]

export const sim = ({ title }: { title: string }) => {
        let [desk, region, isSound]: [ReturnType<typeof createDesk>, any, boolean] = [{} as any, null, true]
        const t = start(title, { tab: () => ({ apply: desk.apply, nap: desk.nap }) })
        const check = (axis: string, isKept: boolean, seen: () => any) => (isSound = t.check(axis, isKept, undefined, isKept || seen()) && isSound)
        const node = t.node('tab', 'tab')
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: ['calm', 'crowd'][seed % 2], event: ['small', 'large'][(seed >> 1) % 2], text: 'mixed' }
                        const { below, pick } = t.rand(seed)
                        desk = createDesk(below, node, check, t.browser().clip)
                        await node.boot()
                        const { act, clip, first, model, read, run, seen, settle, snap, table } = desk
                        const count = region.event === 'small' ? below(8) + 1 : 200
                        let [before, turn, names]: [{ table: Table; shifts: Shift[]; isSlid: boolean } | null, number, number] = [null, 0, 0]
                        let [isVague, shelf]: [boolean, string[][]] = [false, []]
                        const isFlat = () => !desk.look().by && !desk.look().search
                        const isNext = () => model.cur?.row === NEXT
                        const isMore = () => !!model.cur && model.cur.col >= model.cols.length
                        const isBare = () => !model.cur || model.cur.row < 0 || isNext() || !model.ids.length
                        const key = (key: string, more: object = {}) => ({ type: 'key', key, ...more })
                        const written = async (name: string, want: Table, events: any[], shifts: Shift[] = [], prior: Table | null = table()) => {
                                const was = table()
                                const isSent = ['paste', 'down', 'across'].includes(name) || (['wipe', 'cut'].includes(name) && !!model.far)
                                if (isSent || (['wipe', 'cut'].includes(name) && plain(want) !== plain(was))) desk.hold([aimed(), ...ranged()].filter((id) => name !== 'down' || !(areaOf(model).length > 1) || id !== areaOf(model)[0][0]))
                                await act(name, ...events)
                                isVague = await read(shifts, name === 'insert')
                                if (['type', 'paste', 'down', 'race'].includes(name) && desk.look().search && shifts.length) desk.hold(shifts.map(([at]) => table().ids[at]))
                                if (['type', 'paste', 'down', 'race'].includes(name) && !isFlat() && shifts.length) await read()
                                const cols = want.cols.map((it, at) => (it === '列' && table().cols[at]?.startsWith('列') ? table().cols[at] : it))
                                check('typed', plain([cols, want.rows]) === plain([table().cols, table().rows]), () => [...gap(want, table()), snap().note])
                                before = !prior || (name !== 'type' && plain(prior) === plain(table())) ? before : { table: { ...prior, ids: prior.ids.map((id, at) => (id < 0 ? table().ids[at] : id)) }, shifts: shifts.slice(prior.ids.length - was.ids.length), isSlid: name === 'insert' }
                        }
                        const aimed = () => {
                                const [row, id] = [model.cur?.row ?? -1, model.ids[model.cur?.row ?? -1] ?? 0]
                                return snap().at?.[4] === id || (row >= first() && row < first() + snap().rows.length) ? id : 0
                        }
                        const ranged = () => (model.far ? model.ids.slice(Math.max(boundsOf(model)[0], 0), boundsOf(model)[2] + 1).filter((id) => snap().rows.some(([row]) => row === id)) : [])
                        const headed = async (col: number) => {
                                Object.assign(model, { cur: { row: -1, col }, far: null, start: col })
                                await act('click', { type: 'pick', slot: -1, index: col })
                        }
                        const apart = async () => {
                                if (!model.far) return
                                Object.assign(model, { cur: { row: first(), col: 0 }, far: null, start: 0 })
                                await act('click', { type: 'pick', slot: 0, index: 0 })
                        }
                        const lined = async (menu: any, on: number, index: number) => {
                                await apart()
                                const slot = Math.min(on, snap().rows.length - 1)
                                const [row, side] = [first() + slot, model.cols.length - 1]
                                const [cur, far] = index < 0 ? [{ row, col: 0 }, { row, col: side }] : [{ row: 0, col: index }, { row: model.ids.length - 1, col: index }]
                                Object.assign(model, { cur, far, start: cur.col, all: index < 0 ? 'row' : 'col' })
                                await act('menu', { ...menu, kind: index < 0 ? 'row' : 'col', slot: index < 0 ? slot : -1, index })
                                seen()
                                if (region.use === 'crowd' && below(3) === 0) await stirred()
                                return snap().menu !== null && model.far !== null && isSound
                        }
                        const blank = () => table().cols.map(() => '')
                        const rowed = async (at: number, events: any[]) => {
                                const [area, side] = [areaOf(model), model.cols.length - 1]
                                await written('insert', { ...table(), rows: wedged(table().rows, at, area.map(blank)) }, events, area.map((): Shift => [at, 1]))
                                return Object.assign(model, { cur: { row: at, col: 0 }, far: area.length > 1 ? { row: at + area.length - 1, col: side } : null, start: 0, all: area.length > 1 ? 'row' : null })
                        }
                        const wiped = (area: number[][]) => put(table(), area.flatMap(([id, ...cols]) => cols.map((col): [number, number, string] => [id, col, ''])))
                        const bared = (area: number[][]) => laid(table(), area.flatMap(([id, ...cols]) => cols.map((col): [number, number, string] => [id, col, ''])))
                        const sorted = (looks: any[][]) => looks.map(plain).sort()
                        const copied = (area: number[][], was = table()) => {
                                shelf = area.map(([id, ...cols]) => cols.map((col) => was.rows[was.ids.indexOf(id)][col]))
                                check('copy', clip.text === sheetOf(area, was), () => [area.length, sheetOf(area, was).slice(0, 80), clip.text.slice(0, 80)])
                                check('ink', plain(sorted(clip.looks)) === plain(sorted(looksOf(shelf))), () => ['copy', sorted(clip.looks).slice(0, 4), sorted(looksOf(shelf)).slice(0, 4)])
                        }
                        const again = async (was: Table) => {
                                if (isVague) await STEPS.click()
                                await STEPS.type()
                                const now = table()
                                if (plain(now) === plain(was)) return
                                await act('again', key('y', { meta: true }))
                                isVague = (await read()) || isVague
                                check('undo', plain(table()) === plain(now), () => ['again', snap().note, gap(now, table())])
                        }
                        const MENU: Record<string, (menu: any, slot: number, index: number) => Promise<any>> = {
                                async insertRow(menu, slot) {
                                        if (!(await lined(menu, slot, -1))) return
                                        const [at, side] = [table().ids.indexOf(model.ids[model.cur!.row]), pick([0, 1])]
                                        const want = { ...table(), rows: wedged(table().rows, at + side, [blank()]) }
                                        await written('insert', want, [{ type: 'insert', kind: 'row', side: side ? 'after' : 'before' }], [[at + side, 1]])
                                        const id = table().ids[at + side]
                                        desk.hold([id])
                                        await read()
                                        const row = model.ids.indexOf(id)
                                        Object.assign(model, { cur: { row, col: 0 }, far: null, start: 0 })
                                },
                                async removeRow(menu, slot) {
                                        if (!(await lined(menu, slot, -1))) return
                                        const at = table().ids.indexOf(model.ids[model.cur!.row])
                                        model.far = null
                                        await written('remove', { ...table(), rows: wedged(table().rows, at, [], 1) }, [{ type: 'remove', kind: 'row' }], [[at, -1]])
                                },
                                async insertCol(menu, _, index) {
                                        const side = pick([0, 1])
                                        if (!(await lined(menu, 0, index))) return
                                        const at = model.cur!.col + side
                                        const want = { ...table(), cols: wedged(table().cols, at, ['列']), rows: table().rows.map((row) => wedged(row, at, [''])) }
                                        await written('insert', want, [{ type: 'insert', kind: 'col', side: side ? 'after' : 'before', base: '列' }])
                                        Object.assign(model, { cur: { row: -1, col: at }, far: null, start: at })
                                },
                                async removeCol(menu, _, index) {
                                        if (table().cols.length < 3 || desk.look().by === table().cols[index]) return
                                        await headed(index)
                                        await written('remove', { ...table(), cols: wedged(table().cols, index, [], 1), rows: table().rows.map((row) => wedged(row, index, [], 1)) }, [{ ...menu, kind: 'head', slot: -1, index }, { type: 'remove', kind: 'col' }])
                                },
                                async cutRow(menu, slot) {
                                        if (!(await lined(menu, slot, -1))) return
                                        const [area, was] = [areaOf(model), table()]
                                        await written('cut', bared(area), [{ type: 'cut', kind: 'row' }])
                                        copied(area, was)
                                },
                                async rows(menu) {
                                        const [tall, act_on] = [Math.min(snap().rows.length, snap().tall), pick(['remove', 'remove', 'insert', 'insert', 'wipe', 'cut', 'copy'])]
                                        const [from, to, side] = [below(tall), below(tall), model.cols.length - 1]
                                        const [top, size] = [first() + Math.min(from, to), Math.abs(from - to) + 1]
                                        Object.assign(model, { cur: { row: first() + from, col: 0 }, far: { row: first() + to, col: side }, start: 0, all: 'row' })
                                        await act('whole', { type: 'whole', kind: 'row', slot: from }, { type: 'whole', kind: 'row', slot: to, reach: true })
                                        seen()
                                        const [area, was] = [areaOf(model), table()]
                                        const events = [{ ...menu, kind: 'row', slot: top - first() + below(size), index: -1 }, { type: act_on, kind: 'row' }]
                                        const gone = area.map(([id]) => table().ids.indexOf(id)).sort((a, b) => a - b)
                                        if (act_on === 'copy') return act('copy', ...events).then(() => copied(area))
                                        if (act_on === 'insert' && !isFlat()) return
                                        if (act_on === 'insert') {
                                                const at = top + pick([0, size])
                                                return rowed(at, at > top || below(2) ? [events[0], { ...events[1], side: at > top ? 'after' : 'before' }] : [key('=', { meta: true, alt: true })])
                                        }
                                        if (act_on === 'remove' && gone.length === table().ids.length) return
                                        if (act_on !== 'remove') await written(act_on, act_on === 'cut' ? bared(area) : wiped(area), events)
                                        if (act_on === 'cut') copied(area, was)
                                        if (act_on !== 'remove') return
                                        Object.assign(model, { cur: { row: top, col: 0 }, far: null, start: 0 })
                                        await written('remove', { ...table(), rows: table().rows.filter((_, at) => !gone.includes(at)) }, events, gone.map((at, on): Shift => [at - on, -1]))
                                },
                                async cols(menu) {
                                        const [from, to, act_on] = [below(model.cols.length), below(model.cols.length), pick(['remove', 'insert', 'insert', 'wipe', 'copy'])]
                                        const [left, right] = [Math.min(from, to), Math.max(from, to)]
                                        Object.assign(model, { cur: { row: 0, col: from }, far: { row: model.ids.length - 1, col: to }, start: from, all: 'col' })
                                        await act('whole', { type: 'whole', kind: 'col', index: from }, { type: 'whole', kind: 'col', index: to, reach: true })
                                        seen()
                                        const events = [{ ...menu, kind: pick(['col', 'head']), slot: -1, index: left + below(right - left + 1) }, { type: act_on, kind: 'col' }]
                                        const isIn = (_: any, at: number) => at < left || at > right
                                        if (act_on === 'copy') return act('copy', ...events).then(() => copied(areaOf(model)))
                                        if (act_on === 'insert') {
                                                const [size, more] = [right - left + 1, pick([0, 1])]
                                                const [at, bare] = [more ? right + 1 : left, <T>(it: T) => Array.from({ length: size }, () => it)]
                                                await written('insert', { ...table(), cols: wedged(table().cols, at, bare('列')), rows: table().rows.map((row) => wedged(row, at, bare(''))) }, [events[0], { ...events[1], side: more ? 'after' : 'before', base: '列' }])
                                                return Object.assign(model, { cur: { row: size > 1 ? 0 : -1, col: at }, far: size > 1 ? { row: model.ids.length - 1, col: at + size - 1 } : null, start: at, all: size > 1 ? 'col' : null })
                                        }
                                        if (act_on === 'wipe') return written('wipe', wiped(areaOf(model)), events)
                                        if (model.cols.length - (right - left) < 3 || !isIn(null, table().cols.indexOf(desk.look().by))) return
                                        Object.assign(model, { cur: { row: 0, col: left }, far: null, start: left })
                                        await written('remove', { ...table(), cols: table().cols.filter(isIn), rows: table().rows.map((row) => row.filter(isIn)) }, events)
                                },
                                async copyCol(menu, _, index) {
                                        if (!(await lined(menu, 0, index))) return
                                        await act('copy', { type: 'copy', kind: 'col' })
                                        copied(areaOf(model))
                                },
                                async wipeCol(menu, _, index) {
                                        if (!(await lined(menu, 0, index))) return
                                        await written('wipe', wiped(areaOf(model)), [{ type: 'wipe', kind: 'col' }])
                                },
                        }
                        const grown = (count: number) => ({ ...table(), ids: [...table().ids, ...Array.from({ length: count }, (_, at) => -1 - at)], rows: [...table().rows, ...Array.from({ length: count }, blank)] })
                        const under = (count: number) => Array.from({ length: count }, (_, at): Shift => [table().ids.length + at, 1])
                        const OTHER: Record<string, () => Promise<any>> = {
                                async tail() {
                                        await run({ type: 'row.add', id: 'you', page: 'p' })
                                        return under(1)
                                },
                                async row() {
                                        const at = below(table().rows.length)
                                        await run({ type: 'row.add', id: 'you', page: 'p', at: table().ids[at] })
                                        return [[at, 1]]
                                },
                                async gone() {
                                        const at = below(table().rows.length)
                                        if (table().rows.length > 1) await run({ type: 'row.del', id: 'you', page: 'p', row: table().ids[at] })
                                        return table().rows.length > 1 ? [[at, -1]] : []
                                },
                                col: async () => void (await run({ type: 'col.add', id: 'you', page: 'p', col: `y${++names}`, before: pick(['', ...table().cols]) })),
                                name: () => run({ type: 'col.name', id: 'you', page: 'p', col: pick(table().cols.filter((it) => it !== desk.look().by)), name: `y${++names}` }),
                                cell: async () => table().ids.length > 0 && run({ type: 'cell', id: 'you', page: 'p', row: pick(table().ids), col: pick(table().cols), text: pick(TEXTS), marks: [] }),
                        }
                        const STEPS: Record<string, () => Promise<any>> = {
                                async key() {
                                        const move: Key = { key: pick(KEYS), shift: below(3) === 0, meta: below(4) === 0 }
                                        if (!model.ids.length) return
                                        const isKnown = !model.cur || isNext() || !isFlat() || Math.abs(model.cur.row - first()) < 20 || (move.meta && !move.key.startsWith('Page')) || table().ids.at(-1) === table().ids.length
                                        const edge = isNext() ? -1 : (((move.shift ? model.far : null) ?? model.cur)?.row ?? -1)
                                        const isPast = move.key === 'PageDown' && isFlat() && table().ids.at(-1) !== table().ids.length && edge - first() + snap().tall >= snap().rows.length
                                        if (!isKnown || isPast) return STEPS.click()
                                        if (model.cur || !snap().at) Object.assign(model, model.cur ? stepped(model, move, [first(), snap().tall, snap().at?.[5] === 'made']) : { cur: { row: first(), col: 0 }, far: null, start: 0, all: null })
                                        const isMoved = !!snap().at && !move.shift
                                        await act('key', key(move.key, move))
                                        const aim = move.shift ? model.far : model.cur
                                        const row = Math.min(aim?.row ?? -1, model.ids.length)
                                        if (row >= 0) check('cursor', row >= first() && row < first() + snap().tall, () => ['hidden', aim, first(), snap().at, snap().far])
                                        const { lefts, left, wide, sel } = snap()
                                        if (sel && isMoved) check('cursor', lefts[sel[1]] >= left && lefts[sel[1] + 1] > lefts[sel[1]] && Math.min(lefts[sel[1] + 1], lefts[sel[1]] + wide) <= left + wide, () => ['aside', sel, left, wide, lefts])
                                },
                                async click() {
                                        const spot = () => ({ slot: below(Math.min(snap().rows.length, snap().tall)), index: below(model.cols.length) })
                                        const [from, to] = [spot(), below(2) ? spot() : null]
                                        const aim = ({ slot, index }: any) => ({ row: first() + slot, col: index })
                                        if (!snap().rows.length) return
                                        Object.assign(model, { cur: aim(from), far: to && aim(to), start: from.index, all: null })
                                        await act('click', { type: 'pick', ...from }, ...(to ? [{ type: 'pick', ...to, reach: true }] : []))
                                },
                                async blank() {
                                        const [index, slot] = [below(model.cols.length), snap().rows.length]
                                        if (slot >= snap().tall || (isNext() && model.cur!.col === index)) return
                                        Object.assign(model, { cur: null, far: null })
                                        await act('blank', { type: 'press', isCell: false, slot: slot + below(3), index })
                                        seen()
                                        Object.assign(model, { cur: { row: NEXT, col: index }, far: null, start: index, all: null })
                                        await act('blank', { type: 'pick', slot, index })
                                },
                                async more() {
                                        const [{ row, col }, id, text] = [model.cur!, aimed(), pick(['7', 'abc', '予定', ''])]
                                        const way = pick(row !== NEXT && (row < 0 || id) && isFlat() ? ['type', 'type', 'paste', 'leave', 'back'] : ['leave', 'back'])
                                        check('cursor', snap().more.col !== null && snap().cols.length === col, () => ['more', snap().more, snap().at])
                                        await act('more', { type: 'tap', kind: 'head', slot: -1, index: col, box: [0, 0, 0, 0], moved: 0 })
                                        check('cursor', snap().menu === null, () => ['menu', snap().menu])
                                        if (way === 'back') Object.assign(model, { cur: { row, col: col - 1 }, far: null, start: col - 1 })
                                        if (way === 'back') return act('more', key('ArrowLeft'))
                                        if (way === 'leave') Object.assign(model, { cur: null, far: null })
                                        if (way === 'leave') return act('more', { type: 'press', isCell: false, slot: snap().rows.length + below(3), index: col })
                                        const said = row < 0 && text ? `n${++names}` : text
                                        const rows = table().rows.map((line, at) => [...line, row >= 0 && table().ids[at] === id ? text : ''])
                                        const typed = said ? [key(said[0]), { type: 'type', text: said, start: said.length, stop: said.length }, key('Tab')] : [key('F2'), key('Tab')]
                                        const isPasted = way === 'paste' && row >= 0 && said !== ''
                                        await written(isPasted ? 'paste' : 'type', said ? { ...table(), cols: [...table().cols, row < 0 ? said : '列'], rows } : table(), isPasted ? [{ type: 'paste', text: said, looks: null }] : typed, [], said ? table() : null)
                                },
                                async race() {
                                        if (region.use !== 'crowd' || !isNext()) return
                                        await act('race', key('r'), { type: 'type', text: 'race', start: 4, stop: 4 })
                                        await run({ type: 'row.add', id: 'you', page: 'p' })
                                        await settle()
                                        await read(under(1))
                                        await written('race', put(grown(1), [[-1, model.cur!.col, 'race']]), [key('Enter')], under(1))
                                        Object.assign(model, { cur: { row: NEXT, col: model.start } })
                                },
                                async held() {
                                        const [id, next] = [aimed(), pick(LOOKS.slice(0, 3))]
                                        const isNear = !!model.cur && model.cur.row >= first() && model.cur.row < first() + snap().rows.length
                                        if (isBare() || isNext() || !id || !isNear || model.far || desk.look().search || (next.by && !table().cols.includes(next.by))) return
                                        const [{ col }, isGone] = [model.cur!, region.use === 'crowd' && below(3) === 0 && table().rows.length > 1]
                                        const at = table().ids.indexOf(id)
                                        await act('held', key('h'), { type: 'type', text: 'he', start: 2, stop: 2 })
                                        if (isGone) await run({ type: 'row.del', id: 'you', page: 'p', row: id })
                                        if (isGone) await settle()
                                        if (isGone) await read([[at, -1]])
                                        if (isGone) check('typed', !snap().edit && snap().note.endsWith(': he'), () => [snap().edit, snap().note])
                                        if (isGone) return void ((isVague = true), (before = null))
                                        desk.look_to(next)
                                        await act('held', { type: 'look', ...next })
                                        await read()
                                        const [edit, sel] = [snap().edit, snap().sel]
                                        check('typed', edit?.text === 'he' && !!sel && snap().rows[sel[0]]?.[0] === id && sel[1] === col, () => [id, col, edit, sel])
                                        await written('race', put(table(), [[id, col, 'held']]), [{ type: 'type', text: 'held', start: 4, stop: 4 }, key('Enter')])
                                        isVague = true
                                },
                                wheel: () => act('wheel', { type: 'wheel', dx: 0, dy: pick([-300, 300, 300]) }, { type: 'wheel', dx: 0, dy: pick([-300, 300]) }),
                                async type() {
                                        if (isBare() && !isNext()) return
                                        const [events, cells, was]: [any[], [number, number, string][], number[]] = [[], [], [...model.ids]]
                                        const [isUnder, held, isFresh] = [isNext(), aimed(), snap().at?.[5] === 'made']
                                        const isNear = !isUnder && model.cur!.row >= first() && model.cur!.row < first() + snap().rows.length
                                        for (let left = isFlat() || isNear || isUnder ? pick([1, 1, 2, 4]) : 1; left > 0; left--) {
                                                const [{ row: on, col }, text] = [model.cur!, pick(['7', 'abc', '予定', '0'])]
                                                const end = pick(isFlat() || isUnder ? ['Enter', 'Tab', 'Escape'] : left > 1 ? ['Tab', 'Escape'] : ['Enter', 'Tab', 'Escape'])
                                                events.push(key(text[0]), { type: 'type', text, start: text.length, stop: text.length }, key(end), ...(below(2) ? [null] : []))
                                                if (on === NEXT && end !== 'Escape') was.push(model.ids.length - was.length - 1)
                                                const row = on === NEXT && end !== 'Escape' ? was.length - 1 : on
                                                if (end !== 'Escape') cells.push([was[row], col, text])
                                                const isLast = isFresh || on === NEXT || row === was.length - 1
                                                const [down, right] = [isLast ? NEXT : Math.min(row + 1, was.length - 1), Math.min(col + 1, model.cols.length - 1)]
                                                Object.assign(model, { far: null, cur: end === 'Enter' ? { row: down, col: model.start } : end === 'Tab' ? { row, col: right } : { row, col } })
                                        }
                                        const made = (all: typeof cells) => put(grown(new Set(all.map(([id]) => id).filter((id) => id < 0)).size), all)
                                        const steps = cells.map((_, at) => made(cells.slice(0, at)))
                                        const prior = steps.findLast((it) => plain(it) !== plain(made(cells))) ?? null
                                        const [size, isMade] = [model.ids.length, model.cur!.row !== NEXT && model.cur!.row >= model.ids.length]
                                        if (isMade && !isFlat()) model.cur!.row = NEXT
                                        if (plain(made(cells)) !== plain(table())) desk.hold([held])
                                        await written('type', made(cells), events, under(was.length - size), prior)
                                        if (isMade && !isFlat()) model.cur!.row = model.ids.indexOf(table().ids.at(-1)!)
                                        isVague ||= !isFlat() && !isUnder && cells.length > 1
                                },
                                async long() {
                                        const slot = (model.cur?.row ?? -1) - first()
                                        if (isBare() || model.far || isMore() || slot < 0 || slot >= snap().rows.length) return
                                        const [{ row, col }, held, fit] = [model.cur!, aimed(), { type: 'fit', wide: 30, tall: 12 }]
                                        const cell = table().rows[table().ids.indexOf(model.ids[row])][col]
                                        const [was, at] = [textOf(cell), below(textOf(cell).length + 1)]
                                        await act('long', key('F2'), { ...fit, tall: pick([12, 12, below(6) + 1]) }, { type: 'size', wide: below(40) + 1, tall: below(30) + 1 })
                                        const { edit, sel, lefts, left, wide, tall } = snap()
                                        if (!edit || !sel) return
                                        const right = lefts[sel[1]] + Math.max(edit.wide!, lefts[sel[1] + 1] - lefts[sel[1]])
                                        check('fit', sel[0] + edit.tall! <= tall && lefts[sel[1]] >= left && right <= left + wide, () => ['box', sel, edit.wide, edit.tall, left, wide, tall, lefts])
                                        const text = `${was.slice(0, at)}\n${was.slice(at)}`
                                        const how = pick([{ alt: true }, { shift: true }, ...(was.includes('\n') ? [{}] : [])])
                                        const line = !inkOf(cell).bold && below(2) ? [key('Enter', how)] : [key('Enter', { soft: true }), { type: 'type', text, start: at + 1, stop: at + 1 }]
                                        desk.hold([held])
                                        await written('long', put(table(), [[model.ids[row], col, text]]), [{ type: 'select', text: was, start: at, stop: at }, ...line, { type: 'select', text: `${was}?`, start: 0, stop: 0 }, key('Enter', { meta: true }), fit])
                                        model.start = col
                                },
                                async ink() {
                                        if (isBare()) return
                                        const [{ row, col }, fill] = [model.cur!, pick(['', '#fde68a', '#bfdbfe'])]
                                        const isNear = row >= first() && row < first() + snap().rows.length
                                        if (!model.far && !isNear) return
                                        const cellOf = (id: number, at: number) => table().rows[table().ids.indexOf(id)][at]
                                        const seen = model.cols.map((name) => snap().head.includes(name))
                                        const near = areaOf(model).map(([id, ...at]) => [id, ...at.filter((it) => seen[it])]).filter(([id]) => snap().rows.some((it: any) => it[0] === id))
                                        const all = [...(isNear && seen[col] ? [cellOf(model.ids[row], col)] : []), ...near.flatMap(([id, ...at]) => at.map((it) => cellOf(id, it)))]
                                        const bold = !inkOf(all.find(textOf) ?? '').bold
                                        const times = pick(all.some(textOf) ? [0, 0, 0, 1, 1, 2, 3] : [0, 1])
                                        const turned = (count: number) => (count > 0 ? painted(table(), areaOf(model), times ? { bold: bold === (count % 2 === 1) } : { fill }) : table())
                                        const quick = Array.from({ length: times }).flatMap(() => (below(2) ? [key('b', { meta: true })] : [key('b', { meta: true }), null]))
                                        if (times && !model.far) desk.hold([aimed()])
                                        process.stderr.write(`DBG cur ${JSON.stringify(model.cur)} far ${JSON.stringify(model.far)} all ${JSON.stringify(all)} bold ${bold} times ${times} marks ${JSON.stringify(snap().marks)} at ${JSON.stringify(snap().at)} range ${JSON.stringify(snap().range)} head ${JSON.stringify(snap().head)} cols ${JSON.stringify(snap().cols)}\n`)
                                        await written('ink', turned(times || 1), times ? quick : [{ type: 'fill', value: fill }], [], turned(times - 1))
                                        process.stderr.write(`DBG done marks ${JSON.stringify(snap().marks)}\n`)
                                },
                                async copy() {
                                        if (isBare()) return
                                        await act('copy', key('c', { meta: true }))
                                        copied(areaOf(model))
                                },
                                wipe: async () => void (isBare() || (await written('wipe', wiped(areaOf(model)), [key(pick(['Delete', 'Backspace']))]))),
                                async paste() {
                                        const [isHeld, isInk] = [shelf.length > 0 && below(3) === 0, below(3) === 0]
                                        const size = pick([[1, 1], [1, 1], [1, 2], [2, 1], [2, 2], [4, 1], [6, 2]])
                                        const drawn = () => inked(pick(['p', 'q', '', '1']), isInk ? pick([{}, { bold: true }, { fill: '#fecaca' }]) : {})
                                        const cells = isHeld ? shelf : Array.from({ length: size[0] }, () => Array.from({ length: size[1] }, drawn))
                                        const [tall, wide] = [cells.length, cells[0].length]
                                        const isUnder = isNext()
                                        if (isBare() && !isUnder) return
                                        if (isUnder) model.cur = { row: model.ids.length, col: model.cur!.col }
                                        const [top, left] = boundsOf(model)
                                        const more = Math.max(0, top + tall - model.ids.length)
                                        if ((more > 0 && !isFlat() && !isUnder) || left + wide > model.cols.length) return void (isUnder && (model.cur = { row: NEXT, col: left }))
                                        const want = (isHeld || isInk ? laid : put)(grown(more), pasted({ ...model, ids: [...model.ids, ...grown(more).ids.slice(table().ids.length)] }, cells))
                                        const text = cells.map((row) => `${row.map(textOf).join('\t')}\n`).join('')
                                        const given = isHeld ? { ...clip } : { text, looks: isInk ? looksOf(cells) : null }
                                        const isHere = isUnder || top >= first() && top < first() + snap().rows.length
                                        const next = { all: null, cur: { row: top, col: left }, far: isHere ? { row: top + tall - 1, col: left + wide - 1 } : null, start: left }
                                        if (!isUnder && (tall > 1 || (wide > 1 && !model.far))) Object.assign(model, next)
                                        if (!isUnder && !(model.far && tall === 1)) desk.hold(model.ids.slice(top, top + tall))
                                        await written('paste', want, [{ type: 'paste', ...given }], under(more))
                                        if (isUnder && isFlat()) Object.assign(model, next, tall > 1 || wide > 1 ? {} : { far: null })
                                        if (isUnder && !isFlat()) Object.assign(model, { ...next, far: null, cur: { row: model.ids.indexOf(table().ids.at(-more)!), col: left } })
                                },
                                async down() {
                                        const [events, over] = [['r', 'Enter', 'd'].map((it) => key(it, { meta: true })), isNext() ? (table().rows[table().ids.indexOf(model.ids.at(-1)!)]?.[model.cur!.col] ?? '') : '']
                                        if (isNext() && !textOf(over)) return await written('down', table(), events)
                                        if (isNext()) {
                                                const [row, col] = [model.ids.length, model.cur!.col]
                                                await written('down', laid(grown(1), [[-1, col, over]]), events, under(1))
                                                return void Object.assign(model, { all: null, far: null, cur: { row: isFlat() ? row : model.ids.indexOf(table().ids.at(-1)!), col }, start: col })
                                        }
                                        if (isBare()) return
                                        const [area, isNear] = [areaOf(model), model.cur!.row >= first() && model.cur!.row < first() + snap().rows.length]
                                        const [top, ...rest] = model.far && area.length > 1 ? area : [[model.ids[boundsOf(model)[0] - 1]], ...area]
                                        if (!area.length || !top[0] || (area.length < 2 && !isNear)) return
                                        const line = table().rows[table().ids.indexOf(top[0])]
                                        await written('down', laid(table(), rest.flatMap(([id, ...cols]) => cols.map((col): [number, number, string] => [id, col, line[col]]))), [key('d', { meta: true })])
                                },
                                async across() {
                                        if (isBare()) return
                                        const [area, { row, col }, isRight] = [areaOf(model), model.cur!, below(2) === 0]
                                        const lineOf = (id: number) => table().rows[table().ids.indexOf(id)]
                                        const isSeen = [model.ids[row], ...area.map(([id]) => id)].every((id) => snap().rows.some((it: any) => it[0] === id))
                                        if (!area.length || !isSeen || (isRight ? area[0].length < 3 && col < 1 : !model.far)) return
                                        const [from, on] = [area[0].length > 2 ? area[0][1] : col - 1, area[0].length > 2 ? 2 : 1]
                                        const all = isRight ? area.flatMap(([id, ...cols]) => cols.slice(on - 1).map((it): [number, number, string] => [id, it, lineOf(id)[from]])) : area.flatMap(([id, ...cols]) => cols.map((it): [number, number, string] => [id, it, lineOf(model.ids[row])[col]]))
                                        await written('across', laid(table(), all), [key(isRight ? 'r' : 'Enter', { meta: true })])
                                },
                                async undo() {
                                        if (!before) return
                                        const [was, now] = [before, table()]
                                        await act('undo', key('z', { meta: true }))
                                        isVague = await read(was.shifts.map(([at, step]): Shift => [at, -step]).reverse(), was.isSlid)
                                        check('undo', plain(table()) === plain(was.table), () => ['undo', snap().note, gap(was.table, table())])
                                        before = null
                                        if (below(3) === 0) return again(was.table)
                                        await act('redo', key('z', { meta: true, shift: true }))
                                        isVague = (await read(was.shifts, was.isSlid)) || isVague
                                        check('undo', plain(table()) === plain(now), () => ['redo', snap().note, gap(now, table())])
                                },
                                async look() {
                                        const [was, next] = [plain(desk.look()), pick(LOOKS)]
                                        if (next.by && !table().cols.includes(next.by)) return
                                        desk.look_to(next)
                                        await act('look', { type: 'look', ...next })
                                        await read()
                                        if (plain(next) !== was) Object.assign(model, { cur: null, far: null })
                                },
                                async shown() {
                                        for (const shown of [table().cols, []]) await act('look', { type: 'look', shown }).then(seen)
                                },
                                async whole() {
                                        const [kind, last, { cur }] = [pick(['page', 'row', 'col']), model.ids.length - 1, model]
                                        const side = model.cols.length - 1
                                        if (isBare()) return
                                        const [from, to] = kind === 'page' ? [[0, 0], [last, side]] : kind === 'row' ? [[cur!.row, 0], [cur!.row, side]] : [[0, cur!.col], [last, cur!.col]]
                                        await act('whole', kind === 'page' ? key('a', { meta: true }) : key(' ', kind === 'row' ? { shift: true } : { meta: true }))
                                        Object.assign(model, { cur: { row: from[0], col: from[1] }, far: { row: to[0], col: to[1] }, start: from[1], all: kind })
                                        if (kind !== 'row' || !isFlat() || below(2) || cur!.row < first() || cur!.row + 3 >= Math.min(model.ids.length, first() + snap().tall)) return
                                        for (let more = below(3); more > 0; more--) {
                                                Object.assign(model, stepped(model, { key: 'ArrowDown', shift: true }, [first(), snap().tall, false]))
                                                await act('key', key('ArrowDown', { shift: true }))
                                        }
                                        seen()
                                        await rowed(cur!.row, [key('=', { meta: true, alt: true })])
                                },
                                async menu() {
                                        if (!snap().rows.length) return
                                        const menu = { type: 'menu', x: 1, y: 1 }
                                        await MENU[pick(Object.keys(MENU))](menu, below(Math.min(snap().rows.length, snap().tall)), below(model.cols.length))
                                },
                                async name() {
                                        const [index, name] = [below(model.cols.length), `n${++names}`]
                                        if (!snap().rows.length || desk.look().by) return
                                        await headed(index)
                                        const want = { ...table(), cols: wedged(table().cols, index, [name], 1) }
                                        Object.assign(model, { cur: { row: first(), col: index }, far: null, start: index })
                                        await written('name', want, [{ type: 'pick', slot: -1, index }, key('n'), { type: 'type', text: name, start: 1, stop: 1 }, key('Enter')])
                                },
                                async title() {
                                        const [left, wide, tall] = [below(model.cols.length), below(3) + 1, below(4)]
                                        const [more, added] = [Math.max(0, tall - model.ids.length), Math.max(0, left + wide - model.cols.length)]
                                        if (!snap().rows.length || (more > 0 && !isFlat())) return
                                        const heads = Array.from({ length: wide }, () => (below(4) ? `h${++names}` : ''))
                                        const texts = Array.from({ length: tall }, () => heads.map(() => pick(['p', 'q', '1', ''])))
                                        const wider = grown(more)
                                        const cols = [...wider.cols, ...Array.from({ length: added }, () => '列')].map((name, at) => heads[at - left] || name)
                                        const base = { ids: wider.ids, cols, rows: wider.rows.map((row) => [...row, ...Array.from({ length: added }, () => '')]) }
                                        const ids = [...model.ids, ...wider.ids.slice(table().ids.length)].slice(0, tall)
                                        const by = cols[table().cols.indexOf(desk.look().by)] ?? ''
                                        const isSame = by === desk.look().by
                                        await headed(left)
                                        if (!isSame) desk.look_to({ ...desk.look(), by })
                                        desk.hold(ids)
                                        await written('paste', put(base, texts.flatMap((row, at) => row.map((text, on): [number, number, string] => [ids[at], left + on, text]))), [{ type: 'paste', text: [heads, ...texts].map((row) => `${row.join('\t')}\n`).join(''), looks: null }], under(more))
                                        if (!isSame) before = null
                                },
                        }
                        const stirred = async () => {
                                const name = pick(Object.keys(OTHER))
                                t.note(`other ${name}`)
                                const shifts = await OTHER[name]()
                                await settle()
                                isVague = await read(Array.isArray(shifts) ? shifts : [], name === 'row')
                                t.note(`→ ${plain({ shifts, at: snap().at, far: snap().far, sel: snap().sel, menu: snap().menu })}`)
                                before = null
                                if (isVague) await STEPS.click()
                                isVague = false
                                seen()
                        }
                        const dropped = async () => {
                                const by = pick([',', ';', '\t'])
                                const heads = Array.from({ length: below(3) + 2 }, (_, at) => `f${at}`)
                                const rows = Array.from({ length: below(4) + 1 }, () => heads.map(() => pick(TEXTS)))
                                const cell = (text: string) => (/[",;\t\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text)
                                await act('file', { type: 'file', name: 'drop.csv', text: [heads, ...rows].map((row) => row.map(cell).join(by)).join('\n') })
                                const found = await run({ type: 'query', text: `select ${heads.join()} from "drop" order by "_id"` }).catch(String)
                                check('typed', snap().page === 'drop' && plain(found) === plain(rows.map((row) => row.map((text) => text || null))), () => ['file', by, rows, found, snap().page, snap().note])
                        }
                        await desk.open(Array.from({ length: count }, (_, at) => [`${below(50)}`, `b${at}`, pick(TEXTS), '']))
                        await read()
                        for (; turn < turns && isSound; turn++) {
                                await STEPS[pick(FLOW)]()
                                if (isVague) await STEPS.click()
                                isVague = false
                                seen()
                                while (isMore() && isSound) await STEPS.more().then(seen)
                                if (region.use === 'crowd' && below(5) === 0 && isSound) await stirred()
                        }
                        if (isSound) await dropped()
                },
                done: () => t.done(region),
        }
}
