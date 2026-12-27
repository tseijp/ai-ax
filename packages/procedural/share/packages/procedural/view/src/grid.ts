import type { Tree } from './types.ts'

const _WIDTH = 1280

const _PAGES = 'pages/'

const _under = (tree: Tree, head: string): any[] =>
        Object.keys(tree)
                .filter((key) => key.startsWith(head) && !key.slice(head.length).includes('/') && !!tree[key])
                .map((key) => tree[key])
                .sort((a, b) => a.pos - b.pos || String(a.id).localeCompare(String(b.id)))

export const TRACKS = 12

export const frameOf = (cols: number): number => Math.round((_WIDTH * cols) / TRACKS)

export const SP_BREAK = frameOf(6)

export const colsOf = (width: number): number => (width < SP_BREAK ? 4 : TRACKS)

export const shownOf = (width: number, max = 4): number => Math.max(1, Math.min(max, Math.floor(width / 420)))

export const pagesOf = (tree: Tree): any[] => _under(tree, _PAGES)

export const sectionsOf = (tree: Tree, page: string): any[] => _under(tree, `${_PAGES}${page}/sections/`)

export const itemsOf = (tree: Tree, page: string, sid: string): any[] => _under(tree, `${_PAGES}${page}/sections/${sid}/grid/`)

export const kidsOf = (tree: Tree, page: string, sid: string, gid: string): any[] => _under(tree, `${_PAGES}${page}/sections/${sid}/grid/${gid}/items/`)

export const keyedOf = (tree: Tree, page: string): any[] =>
        sectionsOf(tree, page).flatMap((section) =>
                itemsOf(tree, page, section.id).flatMap((item) => {
                        const kids = item.kind === 'group' ? kidsOf(tree, page, section.id, item.id) : []
                        return [{ ...item, key: `${section.id}:${item.id}` }, ...kids.map((kid) => ({ ...kid, key: `${section.id}:${item.id}:${kid.id}` }))]
                }),
        )
