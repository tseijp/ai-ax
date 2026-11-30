const _id = (name: string) => `"${name.replaceAll('"', '""')}"`

const _text = (value: string) => `'${value.replaceAll("'", "''")}'`

export const toggled = (list: string[] = [], id: string) => (list.includes(id) ? list.filter((found) => found !== id) : [...list, id])

export const sqlOf = (page: string, cols: string[], { filterCol, filterVal, sortCol, sortDir, shown = [] }: Record<string, any>) => {
        const picked = shown.filter((col: string) => cols.includes(col))
        const where = cols.includes(filterCol) ? ` where ${_id(filterCol)} is ${_text(filterVal ?? '')}` : ''
        const order = cols.includes(sortCol) ? ` order by ${_id(sortCol)} ${sortDir === 'desc' ? 'desc' : 'asc'}` : ''
        return `select "_id", ${(picked.length ? picked : cols).map(_id).join(', ')} from ${_id(page)}${where}${order}`
}
