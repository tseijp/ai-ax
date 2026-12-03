export const PAGES = 'pages/'

export type Tree = Record<string, any>

const _under = (tree: Tree, head: string): any[] =>
        Object.keys(tree)
                .filter((key) => key.startsWith(head) && !key.slice(head.length).includes('/') && !!tree[key])
                .map((key) => tree[key])
                .sort((a, b) => a.pos - b.pos || String(a.id).localeCompare(String(b.id)))

export const pagePath = (page: string) => `${PAGES}${page}`

export const sectionPath = (page: string, sid: string) => `${pagePath(page)}/sections/${sid}`

export const itemPath = (page: string, sid: string, eid: string) => `${sectionPath(page, sid)}/grid/${eid}`

export const kidPath = (page: string, sid: string, gid: string, eid: string) => `${itemPath(page, sid, gid)}/items/${eid}`

export const keyPath = (page: string, key: string): string => {
        const [sid, a, b] = key.split(':')
        if (b) return kidPath(page, sid, a, b)
        if (a) return itemPath(page, sid, a)
        return sectionPath(page, sid)
}

export const pagesOf = (tree: Tree): any[] => _under(tree, PAGES)

export const sectionsOf = (tree: Tree, page: string): any[] => _under(tree, `${pagePath(page)}/sections/`)

export const itemsOf = (tree: Tree, page: string, sid: string): any[] => _under(tree, `${sectionPath(page, sid)}/grid/`)

export const kidsOf = (tree: Tree, page: string, sid: string, gid: string): any[] => _under(tree, `${itemPath(page, sid, gid)}/items/`)

export const keyedOf = (tree: Tree, page: string): any[] =>
        sectionsOf(tree, page).flatMap((section) =>
                itemsOf(tree, page, section.id).flatMap((item) => {
                        const kids = item.kind === 'group' ? kidsOf(tree, page, section.id, item.id) : []
                        return [{ ...item, key: `${section.id}:${item.id}` }, ...kids.map((kid) => ({ ...kid, key: `${section.id}:${item.id}:${kid.id}` }))]
                }),
        )
