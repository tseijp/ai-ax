type Json = number | string | boolean | null | Json[] | { [k: string]: Json }

type Tables = Record<string, { cols: string[] }>

const _NAMED = /_(page|file)$/

const _PAGES = ['add_page', 'copy_page', 'rename_page']

const _COLS = ['add_column', 'add_field']

const _SAID: Record<string, string> = { add_page: 'page', copy_page: 'page', rename_page: 'page', add_column: 'cols', add_field: 'col', rename_column: 'col' }

const _spare = (name: string, used: string[], own = '') => {
        const rest = used.map((it) => it.toLowerCase()).filter((it) => it !== own.toLowerCase())
        return [name, ...used.map((_, at) => `${name} ${at + 2}`)].find((it) => !rest.includes(it.toLowerCase()))!
}

export const namedOf = (form: string, input: Record<string, any>, tables: Tables): Record<string, any> => {
        const [{ page, col, name }, cols] = [input, tables[input.page]?.cols ?? []]
        const made = _NAMED.test(form) && name ? name.replaceAll('/', '／') : name
        if (_COLS.includes(form)) {
                const all = [col].flat().reduce((out: string[], it) => [...out, _spare(it, [...cols, ...out])], [])
                return { ...input, col: Array.isArray(col) ? all : all[0] }
        }
        if (form === 'set_cells' && input.names) {
                const all = [...new Set([...cols, ...input.cols])]
                return { ...input, cols: input.cols.map((it: string) => (Object.hasOwn(input.names, it) ? _spare(input.names[it], all, it) : it)) }
        }
        if (form === 'rename_column') return { ...input, name: _spare(name, cols, col) }
        return name ? { ...input, name: _PAGES.includes(form) ? _spare(made, Object.keys(tables), form === 'rename_page' ? page : '') : made } : input
}

export const saidOf = (form: string, { name, col }: Record<string, any>, reply: any): [want: Json, found: Json] | null => {
        const [key, want] = [_SAID[form], [name ?? col ?? []].flat()]
        return key && want.length > 0 ? [want, [reply?.[key]].flat()] : null
}
