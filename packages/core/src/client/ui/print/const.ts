export interface PaperSize {
        id: string
        label: string
        css: string
        width: number
        height: number
}
export const papers: PaperSize[] = [
        { id: 'a4', label: 'A4', css: 'A4', width: 210, height: 297 },
        { id: 'b5', label: 'B5', css: 'JIS-B5', width: 182, height: 257 },
        { id: 'a3', label: 'A3', css: 'A3', width: 297, height: 420 },
        { id: 'letter', label: 'Letter', css: 'letter', width: 215.9, height: 279.4 },
]
export const orients = [
        { id: 'portrait', label: '縦' },
        { id: 'landscape', label: '横' },
]
export const MM = 3.7795
export const paperOf = (id: string): PaperSize => papers.find((p) => p.id === id) ?? papers[0]
export const paperPx = (id: string, orient: string): { width: number; height: number } => {
        const p = paperOf(id)
        const w = orient === 'landscape' ? p.height : p.width
        const h = orient === 'landscape' ? p.width : p.height
        return { width: Math.round(w * MM), height: Math.round(h * MM) }
}
