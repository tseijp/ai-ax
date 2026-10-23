const quote = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
export const toCsv = (grid: string[][]): string => grid.map((r) => r.map(quote).join(',')).join('\n')
export const fromCsv = (text: string): string[][] => {
        const out: string[][] = []
        let row: string[] = []
        let cur = ''
        let q = false
        for (let i = 0; i < text.length; i++) {
                const c = text[i]
                if (q && c === '"' && text[i + 1] === '"') (cur += '"'), i++
                else if (c === '"') q = !q
                else if (!q && c === ',') (row.push(cur), (cur = ''))
                else if (!q && (c === '\n' || c === '\r')) {
                        if (c === '\r' && text[i + 1] === '\n') i++
                        row.push(cur)
                        out.push(row)
                        row = []
                        cur = ''
                } else cur += c
        }
        if (cur !== '' || row.length) (row.push(cur), out.push(row))
        return out.filter((r) => r.some((v) => v !== ''))
}
