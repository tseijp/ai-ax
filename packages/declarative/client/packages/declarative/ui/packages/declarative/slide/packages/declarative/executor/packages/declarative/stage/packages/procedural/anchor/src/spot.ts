// @MEMO settled は計測値を 0.5px の許容つきで比べる。=== の厳密な比較に戻さないこと。item を grip で drag している間は item に小数の translate が付き、toolbar の幅の計測値が自分の translateX に応じて 605.59375 と 605.5938110 の間で入れ替わり続ける。厳密に比べると Float の useLayoutEffect が毎回 setState し、React の "Maximum update depth exceeded" で画面が落ちる
const _settled = (prev: number[] | null, next: number[] | null): boolean => (!prev || !next ? prev === next : prev.every((value, order) => Math.abs(value - next[order]) < 0.5))

export const createSpot = (read: () => number[] | null) => {
        const _fans = new Set<() => void>()
        let _at: number[] | null = null
        const measure = (isOn: unknown = true) => {
                const _next = isOn ? read() : null
                if (_settled(_at, _next)) return
                _at = _next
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
                        const _seen = new MutationObserver(measure)
                        const _sized = new ResizeObserver(measure)
                        _seen.observe(host, { attributes: true, attributeFilter: ['style', 'class'] })
                        _sized.observe(host)
                        window.addEventListener('scroll', measure, true)
                        window.addEventListener('resize', measure)
                        return () => (_seen.disconnect(), _sized.disconnect(), window.removeEventListener('scroll', measure, true), window.removeEventListener('resize', measure))
                },
        }
}
