import { slide } from 'ai-ax/client/ui'
import { TRACKS, boxesOf, createSim, placesOf, plain } from './utils/page.ts'
import type { Tree } from './utils/page.ts'

interface Cell {
        key: string
        id: string
        rect: any
        kids: Cell[]
}

const CALLS = { place: 'item.place', move: 'item.move', wrap: 'item.wrap', eject: 'item.eject', section: 'section.move', patch: 'item.patch' }

const [WIDE, LEFT, GAP, STACK, PAD, EDGE] = [1200, 100, 24, 8, 8, 4]

const SIDE = 48

// @NOTE drop guide (spot) が持つ移動先は、server へ送る操作にそのまま入る
const SAID = ['container', 'before', 'target', 'side', 'start', 'span']

const TALL = [40, 90, 60, 140, 50]

const SMALL = [-20, -9, 0, 9, 20].flatMap((dx) => [-6, 0, 6].map((dy) => [dx, dy]))

const EDGES: [edge: number, isVertical: boolean][] = [[-1, false], [1, false], [0, true], [-1, true], [1, true]]

const boxOf = (left: number, top: number, width: number, height: number) => ({ left, top, right: left + width, bottom: top + height, width, height })

const isIn = (rect: any, x: number, y: number) => x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom

const tallOf = (id: string) => TALL[Number(id.slice(1)) % TALL.length]

const isUnder = (key: string, box: string) => key === box || key.startsWith(`${box}:`)

const measured = (left: number, top: number, tracks: number) => ({ left, top, width: WIDE - SIDE * 2, colw: (WIDE - SIDE * 2 - GAP * (tracks - 1)) / tracks, gap: GAP, tracks })

const laidOut = (tree: Tree, tracks: number) => {
        const { heads, under } = boxesOf(tree)
        let edge = 50
        return heads.map(({ key }, at) => {
                const [items, top] = [under(key), edge + EDGE + PAD]
                const metrics = measured(LEFT + SIDE, top, tracks)
                const [places, step] = [placesOf(items.map(({ item }) => item)), metrics.colw + GAP]
                let down = top
                const cells: Cell[] = items.map(({ key: own, item }, slot) => {
                        const [start, span] = tracks < TRACKS ? [0, tracks] : places[slot]
                        const [left, width] = [metrics.left + start * step, span * step - GAP]
                        let next = down
                        const kids = under(own).map(({ key, item }) => {
                                const rect = boxOf(left, next, width, tallOf(item.id))
                                next = rect.bottom + STACK
                                return { key, id: item.id, rect, kids: [] }
                        })
                        const rect = boxOf(left, down, width, kids.length ? next - STACK - down : tallOf(item.id))
                        if (tracks < TRACKS) down = rect.bottom + PAD
                        return { key: own, id: item.id, rect, kids }
                })
                const low = Math.max(...cells.map(({ rect }) => rect.bottom)) + PAD
                const rect = boxOf(LEFT, edge, WIDE, low + EDGE - edge)
                edge = rect.bottom
                return { id: key, next: heads[at + 1]?.key ?? '', rect, metrics, cells, grid: boxOf(LEFT, top - PAD, WIDE, low - top + PAD) }
        })
}

const sceneOf = (secs: any[], id: string, home: any, [x, y]: number[], [dx, dy]: number[]) => {
        const nest = (key: string, rect: any, cells: Cell[]): any => ({ key, rect, kids: cells.filter((it) => !isUnder(it.key, id)).map((it) => ({ id: it.id, rect: it.rect, isHolder: isUnder(id, it.key), inner: it.kids.length ? nest(it.key, it.rect, it.kids) : null })) })
        const sec = secs.find((it) => it.id !== id && isIn(it.rect, x, y))
        const group = sec?.cells.find((it: Cell) => it.kids.length && !isUnder(it.key, id) && isIn(it.rect, x, y))
        const own = id.slice(0, Math.max(0, id.lastIndexOf(':')))
        const isGroup = secs.some(({ cells }) => cells.some((it: Cell) => it.key === id && it.kids.length))
        return { x, y, home, own, isGroup, box: boxOf(home.left + dx, home.top + dy, home.width, home.height), sec: sec ?? null, root: sec ? { ...nest(sec.id, sec.grid, sec.cells), metrics: sec.metrics } : null, inner: group ? nest(group.key, group.rect, group.kids) : null }
}

const reachOf = ({ metrics, cells }: any, cell: Cell, kid: Cell | null) => {
        const step = metrics.colw + GAP
        const of = ({ id, rect }: Cell) => ({ id, rect, start: Math.round((rect.left - metrics.left) / step), end: Math.round((rect.right + GAP - metrics.left) / step) })
        const others = kid ? cell.kids.filter((it) => it !== kid).map(of) : []
        return { metrics, ...of(kid ?? cell), group: kid ? of(cell) : null, items: others.map(({ id, start, end }) => ({ id, span: end - start })), ranges: cells.filter((it: Cell) => it !== cell).map(of) }
}

const asked = (events: any[]) => {
        const [calls, guides]: [any[], any[]] = [[], []]
        // @NOTE drop すると drop guide は消えるので、最後に表示していた guide を別に保持する
        let [area, spot]: any[] = [{ calls: CALLS }, null]
        for (const event of events) {
                for (const [, op, name, more] of slide.explain(slide.compile(event, { slide: area }))) {
                        if (op === 'put') [area, spot] = [{ ...area, ...more }, more.spot ?? spot]
                        if (op === 'call') calls.push({ type: name, ...more })
                        if (op === 'emit' && name === 'guide' && more) guides.push(more)
                }
        }
        return { calls, hints: guides.at(-1)?.hints ?? [], spot }
}

const seenOf = (tree: Tree): Record<string, [start: number, span: number]> => {
        const { heads, under } = boxesOf(tree)
        const spans = heads.flatMap(({ key }) => ((items) => placesOf(items.map(({ item }) => item)).map((place, at) => ({ ...items[at], place })))(under(key)))
        return Object.fromEntries(spans.flatMap(({ key, item, place: [start, span] }) => [[item.id, [start, span]], ...under(key).map((it) => [it.item.id, [start, Math.min(it.item.span ?? span, span)]])] as any))
}

const orderOf = (tree: Tree) => plain((({ heads, under }) => heads.map(({ key }) => under(key).map((it) => [it.item.id, under(it.key).map(({ item }) => item.id)])))(boxesOf(tree)))

export const sim = ({ title }: { title: string }) =>
        createSim(title, async (tree, { check, noted, played }) => {
                const known = new Map<string, any>()
                const done = async (calls: any[]) => {
                        let [now, error] = [tree, '']
                        for (const call of calls) if (!error) ({ now, error } = await played(now, call))
                        return { now, error }
                }
                const landed = async (calls: any[]) => known.get(plain(calls)) ?? known.set(plain(calls), await done(calls)).get(plain(calls))
                const [was, order] = [plain(seenOf(tree)), orderOf(tree)]
                const isSame = (now: Tree) => plain(seenOf(now)) === was && orderOf(now) === order
                for (const tracks of [TRACKS, 4]) {
                        const secs = laidOut(tree, tracks)
                        const cells = secs.flatMap((it) => it.cells.flatMap((cell) => [cell, ...cell.kids]))
                        const spots = [...secs, ...cells].flatMap(({ rect }) => [0.02, 0.5, 0.98].flatMap((x) => [0.02, 0.3, 0.7, 0.98].map((y) => [rect.left + rect.width * x, rect.top + rect.height * y])))
                        for (const { key: id, rect } of [...cells, ...secs.map(({ id, rect }) => ({ key: id, rect }))]) {
                                const [mid, isSection] = [(rect.left + rect.right) / 2, !id.includes(':')]
                                const grabs = [[mid, rect.top - 7], [mid + 8, rect.top + 7], [rect.left + 24, rect.bottom - 6], [rect.right - 24, rect.top + 6]]
                                const moves = [...spots.map((spot) => [grabs[0], spot]), ...(isSection ? [] : grabs.flatMap((from) => SMALL.map(([dx, dy]) => [from, [from[0] + dx, from[1] + dy]])))]
                                for (const [[gx, gy], [x, y]] of moves) {
                                        const { calls, spot } = asked([{ type: 'hover', isSection, scene: sceneOf(secs, id, rect, [x, y], [x - gx, y - gy]) }, { type: 'drop', id, page: 'p', isMoved: true, isSection }])
                                        const isNear = Math.abs(x - gx) <= 20 && Math.abs(y - gy) <= 6
                                        noted(['drop', tracks, id, [gx, gy], [x, y], calls])
                                        const { now, error } = await landed(calls)
                                        const [own, seen] = [id.split(':').at(-1)!, seenOf(now)]
                                        check('taken', !error, () => error)
                                        // @NOTE 他の item は位置だけを比較する。drag した item が抜けて解除された縦並びは、残った 1 つが同じ位置に入り、id が変わる
                                        const [want, laid] = [[spot, ...(spot?.others ?? [])].map((it) => [it?.start, it?.span]), placesOf(boxesOf(now).under(spot?.container ?? '').map(({ item }) => item))]
                                        if (spot?.kind === 'place' && tracks === TRACKS) check('told', plain(seen[own]) === plain(want[0]) && plain([...want].sort((a, b) => a[0] - b[0])) === plain(laid), () => [spot, laid, seen[own]])
                                        if (spot && calls.length === 1 && !isSection) check('told', SAID.every((name) => !(name in spot) || plain(calls[0][name]) === plain(spot[name])), () => [spot, calls])
                                        if (isNear) check('still', isSame(now), () => now)
                                        check('idle', !calls.length || !isSame(now) || plain(now) === plain(tree), () => calls)
                                }
                        }
                }
                for (const sec of laidOut(tree, TRACKS)) {
                        const lines = Array.from({ length: TRACKS + 1 }, (_, at) => sec.metrics.left + at * (sec.metrics.colw + GAP))
                        const held = sec.cells.flatMap((cell) => [null, ...cell.kids].map((kid): [Cell, Cell | null, Cell] => [cell, kid, kid ?? cell]))
                        for (const [cell, kid, { key: id, id: own, rect }] of held) {
                                for (const [edge, isVertical] of EDGES) {
                                        const from = edge < 0 ? rect.left : rect.right
                                        const ends = (edge ? [from - 10, from + 10, ...lines] : [from]).flatMap((x) => (isVertical ? [2, 40] : [0]).map((tall) => [x, tall]))
                                        for (const [x, tall] of ends) {
                                                const { calls, hints } = asked([{ type: 'stretch', id, edge, isVertical, reach: edge ? reachOf(sec, cell, kid) : null, x, tall: rect.height + tall, was: rect.height }, { type: 'stretched', id, page: 'p' }])
                                                noted(['stretch', id, edge, isVertical, x, tall, calls])
                                                const { now, error } = await landed(calls)
                                                check('taken', !error, () => error)
                                                if (edge) check('told', plain(seenOf(now)[own]) === plain([hints[0].start, hints[0].span]), () => [hints, now])
                                                if (Math.abs(x - from) <= 10) check('still', isSame(now), () => now)
                                                check('idle', !calls.length || tall > 8 || !isSame(now) || plain(now) === plain(tree), () => calls)
                                        }
                                }
                        }
                }
        })
