import type { Op } from '@ai-ax/server-db-share'

export const toOp = (key: string, value: string): Op => {
        const [kind, page, row, col, name] = JSON.parse(key)
        const rows: any[][] = JSON.parse(value)
        const head: string | null = rows[0]?.[0] ?? null
        const held: Record<string, any> = kind === 'row' && head !== null ? JSON.parse(head) : {}
        const names = Object.keys(held).filter((found) => found !== '_id')
        if (kind === 'style') return { type: 'echo.style', page, row, col, name, value: head }
        if (kind === 'row') return { type: 'echo.row', page, row, isAlive: head !== null, names, values: names.map((found) => held[found]) }
        return { type: 'echo.cell', page, row, col, text: head, marks: rows.filter((found) => found[1] !== null).map((found) => found.slice(1)) }
}
