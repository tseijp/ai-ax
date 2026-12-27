export const PAPERS: Record<string, [name: string, width: number, height: number]> = {
        a4: ['A4', 794, 1123],
        b5: ['JIS-B5', 688, 971],
        a3: ['A3', 1123, 1587],
        letter: ['letter', 816, 1056],
}

const _STYLE = 'ax-print'

export const paperOf = (paper: string, orient: string): [width: number, height: number] => {
        const [, width, height] = PAPERS[paper] ?? PAPERS.a4
        return orient === 'landscape' ? [height, width] : [width, height]
}

export const printOut = (paper: string, orient: string, title = document.title) => {
        const style = document.getElementById(_STYLE) ?? document.head.appendChild(Object.assign(document.createElement('style'), { id: _STYLE }))
        const kept = document.title
        const done = () => {
                delete document.documentElement.dataset.print
                document.title = kept
                style.remove()
        }
        style.textContent = `@page { size: ${(PAPERS[paper] ?? PAPERS.a4)[0]} ${orient === 'landscape' ? 'landscape' : 'portrait'}; margin: 0 }`
        document.documentElement.dataset.print = ''
        document.title = title
        window.addEventListener('afterprint', done, { once: true })
        window.print()
}
