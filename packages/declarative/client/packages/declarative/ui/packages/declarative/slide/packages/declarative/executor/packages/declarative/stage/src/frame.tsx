import { useEffect, useRef, useState } from 'react'
import { TRACKS } from '@ai-ax/share'
import { lanesOf, sheetOf } from './sheet.ts'
import type { ReactNode } from 'react'

type Props = Record<string, any>

const _STEP = 60

const _NEAR: Props = { rootMargin: '1200px', scrollMargin: '1200px' }

const _useWidth = (margin = 0): [ref: any, width: number] => {
        const ref = useRef<HTMLDivElement>(null)
        const [width, setWidth] = useState(0)
        useEffect(() => {
                const box = new ResizeObserver(() => setWidth(Math.max(0, (ref.current?.clientWidth ?? 0) - margin)))
                box.observe(ref.current!)
                return () => box.disconnect()
        }, [margin])
        return [ref, width]
}

const _useTall = (): [ref: any, tall: number] => {
        const ref = useRef<HTMLDivElement>(null)
        const [tall, setTall] = useState(0)
        useEffect(() => {
                const box = new ResizeObserver(() => setTall(ref.current?.offsetHeight ?? 0))
                box.observe(ref.current!)
                return () => box.disconnect()
        }, [])
        return [ref, tall]
}

// @MEMO _useMore は一覧の終わりが近づくたびに _STEP 枚ずつ足す。枚数は増えるだけで減らさないこと (減らすと高さが変わり、足す / 減らすを繰り返す)。印刷する時 (isWhole) は全てを描く
const _useMore = (count: number, isWhole: boolean): [ref: any, shown: number] => {
        const ref = useRef<HTMLDivElement>(null)
        const [limit, setLimit] = useState(_STEP)
        const isAll = isWhole || limit >= count || !globalThis.IntersectionObserver
        useEffect(() => {
                if (isAll) return
                const eye = new IntersectionObserver((seen) => seen.some((it) => it.isIntersecting) && setLimit(limit + _STEP), _NEAR)
                eye.observe(ref.current!)
                return () => eye.disconnect()
        }, [isAll, limit])
        return [ref, isAll ? count : limit]
}

// @MEMO Frame は page を zoom ではなく transform: scale で縮小 / 拡大すること。zoom は中の input の font-size を 16px 未満にし、iOS が focus 時に画面を拡大する。transform は layout の大きさを変えないので、外側の holder に縮尺後の幅と高さ (sheet の高さを測った値) を持たせる
export const Frame = ({ cols = TRACKS, margin = 0, isFixed = false, scale, sheet, children, ...rest }: Props) => {
        const [ref, room] = _useWidth(margin)
        const [inner, tall] = _useTall()
        const [wide, fit] = sheetOf(cols, room, isFixed)
        const zoom: number = scale ?? fit
        const isSized = room > 0 || scale !== undefined
        return (
                <div ref={ref} data-part="slide-frame" {...rest}>
                        <div data-part="slide-holder" style={{ width: isSized ? wide * zoom : undefined, height: tall > 0 ? tall * zoom : undefined, marginLeft: 'auto', marginRight: 'auto' }}>
                                <div ref={inner} data-part="slide-sheet" className={sheet} style={{ width: isSized ? wide : undefined, transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
                                        {children}
                                </div>
                        </div>
                </div>
        )
}

export const Fit = ({ children, ...rest }: Props & { children: (width: number) => ReactNode }) => {
        const [ref, width] = _useWidth()
        return (
                <div ref={ref} data-part="slide-fit" {...rest}>
                        {children(width)}
                </div>
        )
}

export const Masonry = ({ count, min = 0, gap = 16, isWhole = false, children, ...rest }: Props & { children: (at: number, wide: number) => ReactNode }) => {
        const [ref, width] = _useWidth()
        const [end, shown] = _useMore(count, isWhole)
        const [lanes, wide] = lanesOf(count, width, min, gap)
        return (
                <div ref={ref} data-part="slide-masonry" {...rest}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap }}>
                                {Array.from({ length: lanes }, (_, lane) => (
                                        <div key={lane} style={{ display: 'flex', flex: '1 1 0', flexDirection: 'column', gap, minWidth: 0 }}>
                                                {Array.from({ length: Math.ceil((shown - lane) / lanes) }, (_, order) => children(lane + order * lanes, wide))}
                                        </div>
                                ))}
                        </div>
                        {shown < count && <div ref={end} style={{ height: 1 }} />}
                </div>
        )
}
