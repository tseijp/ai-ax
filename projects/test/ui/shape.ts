import { FRESH, TRACKS, boxesOf, createSim } from './utils/page.ts'
import type { Tree } from './utils/page.ts'

const deedsOf = (tree: Tree) => {
        const { all, heads, under } = boxesOf(tree)
        const [keys, items] = [all.map(({ key }) => key), all.filter(({ key }) => key.includes(':'))]
        const [secs, boxes] = [heads.map(({ key }) => key), [...heads, ...items.filter(({ item }) => item.kind === 'group')].map(({ key }) => key)]
        const spots = [undefined, 0, 5, 11].flatMap((start) => [1, 4, TRACKS].map((span) => ({ start, span })))
        return [
                ...items.flatMap(({ key: id }) => [
                        ...['item.del', 'item.copy'].map((type) => ({ type, id })),
                        ...[1, 4, TRACKS].flatMap((span) => [{ span }, { span, start: 5 }]).map((patch) => ({ type: 'item.patch', id, patch })),
                        ...['', ...secs].map((before) => ({ type: 'item.eject', id, before })),
                        ...boxes.flatMap((container) => ['', ...under(container).map(({ key }) => key)].map((before) => ({ type: 'item.move', id, container, before }))),
                        ...secs.flatMap(under).filter(({ item }) => item.kind !== 'group').flatMap(({ key: target }) => ['top', 'bottom'].map((side) => ({ type: 'item.wrap', id, target, side }))),
                        ...['', ...secs].flatMap((container) => spots.map((spot) => ({ type: 'item.place', id, container, ...spot }))),
                ]),
                ...[...boxes.flatMap((it) => [{ container: it }, { into: it }]), ...['', ...keys].map((after) => ({ after }))].map((spot) => ({ type: 'item.add', item: FRESH, ...spot })),
                ...secs.flatMap((id) => [{ type: 'section.copy', id }, { type: 'section.del', id }, ...['', ...secs].map((before) => ({ type: 'section.move', id, before }))]),
                ...['', ...secs].map((after) => ({ type: 'section.add', after, items: [FRESH] })),
        ]
}

export const sim = ({ title }: { title: string }) =>
        createSim(title, async (tree, { played }) => {
                for (const deed of deedsOf(tree)) await played(tree, deed)
        })
