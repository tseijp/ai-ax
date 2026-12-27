export interface Item {
        id: string
        body: string
        span: number
        kids: Item[] | null
}

export interface Section {
        id: string
        items: Item[]
}

type Tree = Record<string, any>

const _GRID = /^pages\/[^/]+\/sections\/[^/]+\/grid\/[^/]+$/

const _PLACED = ['id', 'pos', 'start', 'span', 'width', 'height']

const _bodyOf = (item: Record<string, any>) => JSON.stringify(Object.entries(item).filter(([key, value]) => !_PLACED.includes(key) && value != null).sort())

const _spanOf = ({ span, width }: Record<string, any>) => span || ((width ?? 0) / 100) * 12

const _under = (tree: Tree, head: string): any[] => {
        const keys = Object.keys(tree).filter((key) => key.startsWith(head) && !key.slice(head.length).includes('/'))
        return keys.map((key) => tree[key]).sort((a, b) => a.pos - b.pos)
}

export const shapeOf = (tree: Tree, page: string): Section[] => {
        const head = `pages/${page}/sections/`
        const kidsOf = (at: string, kind: string) => (kind === 'group' ? _under(tree, `${at}/items/`).map((kid) => ({ id: kid.id, body: _bodyOf(kid), span: _spanOf(kid), kids: null })) : null)
        const itemsOf = (at: string) => _under(tree, `${at}/grid/`).map((item) => ({ id: item.id, body: _bodyOf(item), span: _spanOf(item), kids: kidsOf(`${at}/grid/${item.id}`, item.kind) }))
        return _under(tree, head).map(({ id }) => ({ id, items: itemsOf(`${head}${id}`) }))
}

export const stacked = (tree: Tree): [axis: string, isKept: boolean, seen: string[]] => {
        const thin = Object.keys(tree).filter((key) => _GRID.test(key) && tree[key]?.kind === 'group' && _under(tree, `${key}/items/`).length < 2)
        return ['stack', thin.length === 0, thin]
}

export const plainOf = (sections: Section[], loose = '') => sections.map(({ id, items }) => {
        const all = items.map(({ body, kids }) => kids?.map((it) => it.body) ?? body)
        return id === loose ? all.map((it) => JSON.stringify(it)).sort() : all
})

export const knownOf = (now: Section[], was: Section[]): Section[] => {
        const known = <T extends { id: string }>(list: T[], old: { id: string }[]) => list.filter((it) => old.some(({ id }) => id === it.id))
        return known(now, was).map((section) => {
                const { items } = was.find(({ id }) => id === section.id)!
                return { ...section, items: known(section.items, items).map((item) => ({ ...item, kids: item.kids && known(item.kids, items.find(({ id }) => id === item.id)!.kids ?? []) })) }
        })
}
