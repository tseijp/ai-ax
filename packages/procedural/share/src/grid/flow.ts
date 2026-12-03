export const TRACKS = 12

export const PAGE_WIDTH = 1280

export const MAX_SHOWN = 4

export const MIN_SHOWN = 420

export interface Placement {
        id: string
        start: number
        span: number
        row: number
}

interface Raw {
        place: Placement
        raw: number
}

const _clamp = (value: number) => Math.max(1, Math.min(TRACKS, Math.round(value)))

const _sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

const _rawOf = (span: number, cols: number): number => {
        const wide = Math.max(1, Math.min(cols, Math.ceil((span * cols) / 6)))
        if (cols > 4) return Math.max(2, Math.min(2 * cols, (span * cols) / 6))
        return (wide > cols / 2 ? cols : wide) * 2
}

const _balance = (raws: number[], tracks: number): number[] => {
        const target = Math.min(tracks, 2 * Math.round(_sum(raws) / 2))
        const out = raws.map((raw) => Math.floor(raw))
        const middle = (raws.length - 1) / 2
        const rest = target - _sum(out)
        const isInward = rest % 2 !== 0
        const order = raws.map((raw, at) => ({ at, frac: raw - Math.floor(raw), far: Math.abs(at - middle) })).sort((a, b) => b.frac - a.frac || (isInward ? a.far - b.far : b.far - a.far) || a.at - b.at)
        order.slice(0, Math.max(0, rest)).forEach(({ at }) => out[at]++)
        return out
}

const _rows = (list: Placement[], cols: number): Raw[][] => {
        const rows: Raw[][] = []
        let used = 0
        for (const place of list) {
                const raw = _rawOf(place.span, cols)
                const last = rows[rows.length - 1]
                const isWrapped = !last || place.row !== last[last.length - 1].place.row || used + raw > cols * 2 + 1e-6
                if (isWrapped) rows.push([])
                used = (isWrapped ? 0 : used) + raw
                rows[rows.length - 1].push({ place, raw })
        }
        return rows
}

export const spanOf = (item: any, count: number): number => {
        if (item.span) return _clamp(item.span)
        if (item.width) return _clamp((item.width * TRACKS) / 100)
        return _clamp(Math.floor(TRACKS / Math.max(1, count)))
}

export const flow = (items: any[]): Placement[] => {
        let cursor = 0
        let row = 0
        return items.map((item) => {
                const span = spanOf(item, items.length)
                const wanted = Math.min(item.start ?? cursor, TRACKS - span)
                const isKept = wanted >= cursor || cursor + span <= TRACKS
                const start = wanted >= cursor ? wanted : isKept ? cursor : Math.min(item.start ?? 0, TRACKS - span)
                row += Number(!isKept)
                cursor = start + span
                return { id: item.id, start, span, row }
        })
}

export const compress = (spans: number[]): number[] => {
        const total = _sum(spans)
        if (total <= TRACKS) return spans
        const exact = spans.map((span) => (span * TRACKS) / total)
        const out = exact.map((value) => Math.max(1, Math.floor(value)))
        const order = exact.map((value, at) => ({ at, frac: value - Math.floor(value) })).sort((a, b) => b.frac - a.frac)
        order.slice(0, Math.max(0, TRACKS - _sum(out))).forEach(({ at }) => out[at]++)
        while (_sum(out) > TRACKS && Math.max(...out) > 1) out[out.indexOf(Math.max(...out))]--
        return out
}

export const fit = (list: Placement[], cols: number): Placement[] => {
        if (cols >= TRACKS) return list
        return _rows(list, cols).flatMap((row, at) => {
                const spans = _balance(row.map(({ raw }) => raw), cols * 2)
                const left = (cols * 2 - _sum(spans)) / 2
                return row.map(({ place }, order) => ({ ...place, start: left + _sum(spans.slice(0, order)), span: spans[order], row: at }))
        })
}

export const frameOf = (cols: number): number => Math.round((PAGE_WIDTH * cols) / TRACKS)

export const SP_BREAK = frameOf(6)

export const colsOf = (width: number): number => (width < SP_BREAK ? 4 : TRACKS)

export const floorOf = (cols: number): number => (cols <= 4 ? frameOf(3) : Math.min(frameOf(cols), SP_BREAK))

export const widthOf = (cols: number, room: number): number => Math.max(floorOf(cols), Math.min(frameOf(cols), room))

export const gapOf = (cols: number): [gap: number, pad: number] => (cols <= 4 ? [16, 16] : cols < TRACKS ? [32, 16] : [24, 48])

export const shownOf = (width: number, max = MAX_SHOWN): number => Math.max(1, Math.min(max, Math.floor(width / MIN_SHOWN)))
