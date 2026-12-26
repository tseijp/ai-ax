type Json = number | string | boolean | null | Json[] | { [k: string]: Json }

const _TAILS = ['patch_item', 'move_item', 'place_item', 'wrap_item', 'eject_item', 'copy_item', 'remove_item']

const _NAMED = /_(page|file)$/

const _textAt = (tree: Record<string, any>, { page, id }: Record<string, any>): string => {
        const key = Object.keys(tree).find((it) => it.startsWith(`pages/${page}/`) && it.split('/').pop() === id.split(':').pop())
        return key && typeof tree[key].text === 'string' ? tree[key].text : ''
}

export const bentOf = (form: string, input: Record<string, any>, tree: Record<string, any>, [isTail, isLonger, isDeep]: number[]): Record<string, Json> => {
        const more = form === 'patch_item' && isLonger < 0.5 && typeof input.patch?.text === 'string' ? { patch: { text: `${_textAt(tree, input)}${input.patch.text}` } } : {}
        const name = _NAMED.test(form) && 'name' in input && isDeep < 0.05 ? { name: `${input.name}/x` } : {}
        const id = _TAILS.includes(form) && isTail < 0.2 && input.id?.includes(':') ? { id: input.id.split(':').pop() } : {}
        return { ...input, ...more, ...name, ...id }
}
