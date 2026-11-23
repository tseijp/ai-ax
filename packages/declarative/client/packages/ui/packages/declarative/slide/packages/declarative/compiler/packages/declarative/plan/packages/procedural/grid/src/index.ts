export const TRACKS = 12

export const spanOf = (span: number | undefined, count: number) => Math.max(1, Math.min(TRACKS, span ?? Math.floor(TRACKS / Math.max(1, count))))

export const flow = (spans: number[]) => {
        let cursor = 0
        let line = 0
        return spans.map((span) => {
                const isWrapped = cursor + span > TRACKS
                line += Number(isWrapped)
                cursor = (isWrapped ? 0 : cursor) + span
                return { start: cursor - span, span, line }
        })
}

export const fitOf = (span: number, cols: number) => {
        if (cols >= TRACKS) return span * 2
        if (cols > 4) return Math.max(2, Math.min(cols * 2, Math.round((span * cols) / 6)))
        return span === 1 ? cols / 2 : span <= 3 ? cols : cols * 2
}

export const widthOf = (cols: number) => Math.round((1280 * cols) / TRACKS)
