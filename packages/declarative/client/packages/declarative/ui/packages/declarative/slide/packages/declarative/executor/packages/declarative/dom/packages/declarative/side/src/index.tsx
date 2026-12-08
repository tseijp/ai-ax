import { sideOf } from '@ai-ax/client-ui-slide-executor-dom-side-place'

// @MEMO createSide は section の左右の chip の位置 [x, y] を持つ closure (react も jsx も使わない)。位置の計測に requestAnimationFrame を絶対に使わないこと。毎 frame 回る loop は置かず、描画後 (measure) / scroll / resize / section の大きさと style の変化 (mount が登録する ResizeObserver / MutationObserver) のときだけ sideOf で測る。sideOf の値は整数で chip 自身の位置に左右されないので、比較は === でよい
export const createSide = (id: string, edge: string, gap: number) => {
        const _fans = new Set<() => void>()
        let _at: number[] | null = null
        const measure = (isOn: boolean) => {
                const next = isOn ? sideOf(id, edge, gap) : null
                if (_at?.[0] === next?.[0] && _at?.[1] === next?.[1]) return
                _at = next
                _fans.forEach((fan) => fan())
        }
        return {
                measure,
                snap: () => _at,
                subscribe(fan: () => void) {
                        _fans.add(fan)
                        return () => void _fans.delete(fan)
                },
                mount(host: Element) {
                        const watch = () => measure(true)
                        const seen = new MutationObserver(watch)
                        const sized = new ResizeObserver(watch)
                        seen.observe(host, { attributes: true, attributeFilter: ['style', 'class'] })
                        sized.observe(host)
                        window.addEventListener('scroll', watch, true)
                        window.addEventListener('resize', watch)
                        return () => (seen.disconnect(), sized.disconnect(), window.removeEventListener('scroll', watch, true), window.removeEventListener('resize', watch))
                },
        }
}
