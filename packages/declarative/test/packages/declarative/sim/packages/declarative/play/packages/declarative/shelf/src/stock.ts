import type { Json, Shelf } from './types.ts'

interface Held extends Shelf {
        tree: Record<string, any>
}

const _TRASH = '.trash/'

export const shelfOf = ({ tree, texts }: Held, isWhole = true): Record<string, any> => {
        const files = Object.entries(tree).filter(([key, it]) => key.startsWith('files/') && (isWhole || !it.trashed))
        const pins = (tree.pins ?? []).filter((id: string) => isWhole || !id.startsWith(_TRASH)).sort()
        const held = Object.keys(texts).filter((path) => isWhole || !path.startsWith(_TRASH)).map((path) => [`texts/${path}`, texts[path][0]])
        return Object.fromEntries([['pins', pins], ...held, ...files.map(([key, it]) => [key, { ...it, iso: undefined, bytes: it.site ? undefined : it.bytes }])])
}

export const stocked = ({ tree, files }: Held): [axis: string, isKept: boolean, seen: Json] => {
        const heads = files.filter((path) => !path.startsWith(_TRASH)).flatMap((path) => path.split('/').slice(0, -1).map((_, at, names) => names.slice(0, at + 1).join('/')))
        const rows = Object.keys(tree).filter((key) => key.startsWith('files/')).map((key) => key.slice(6))
        const bare = files.map((path) => path.replace(/\/$/, ''))
        const gaps = [bare.filter((path) => !rows.includes(path)), rows.filter((id) => !bare.includes(id) && !heads.includes(id)), (tree.pins ?? []).filter((id: string) => !rows.includes(id))]
        return ['shelf', gaps.flat().length === 0, gaps.map((it) => it.slice(0, 5))]
}
