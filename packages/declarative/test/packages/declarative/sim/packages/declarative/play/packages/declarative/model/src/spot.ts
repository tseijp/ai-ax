const _SPOT = /^pages\/(.+)\/sections\/([^/]+)(?:\/grid\/([^/]+)(?:\/items\/([^/]+))?)?$/

const _ITEM = /\/grid\/[^/]+$/

export const spotsOf = (tree: Record<string, any>, page: string, form: string): string[] => {
        const found = Object.keys(tree).map((key) => key.match(_SPOT) ?? [])
        const spots = found.filter(([key, on]) => on && on === page && !(form === 'patch_item' && tree[key].kind === 'field')).map((it) => it.slice(2).filter(Boolean).join(':'))
        const isPart = form.includes('section')
        return isPart || form.includes('item') ? spots.filter((it) => isPart !== it.includes(':')) : spots
}

export const boxesOf = (tree: Record<string, any>, page: string): string[] => {
        const isGroup = (it: string) => tree[`pages/${page}/sections/${it.replace(':', '/grid/')}`]?.kind === 'group'
        return [...spotsOf(tree, page, 'section'), ...spotsOf(tree, page, 'item').filter(isGroup)]
}

export const itemsOf = (tree: Record<string, any>) => {
        const keys = Object.keys(tree)
        return keys.filter((key) => _ITEM.test(key)).map((key) => ({ ...tree[key], items: keys.filter((it) => it.startsWith(`${key}/items/`)).map((it) => tree[it]) }))
}
