import { floatOf, settled } from '@ai-ax/client-ui-slide-executor-dom-float-place'

// @MEMO createFloat は toolbar の位置 [左へずらす量, 下に出すか, 最大幅] を持つ closure (react も jsx も使わない)。measure は必ず settled (0.5px の許容つきの比較) を通してから値を書き換える。計測値をそのまま === で比べないこと (drag 中に無限 loop になり "Maximum update depth exceeded" で落ちる。理由は place の settled の @MEMO)。位置の計測に requestAnimationFrame を絶対に使わないこと
export const createFloat = (id: string, gap: number) => {
        const _fans = new Set<() => void>()
        let _at: [shift: number, isBelow: boolean, room: number] = [0, false, 0]
        const measure = () => {
                const next = floatOf(id, gap)
                if (!next || settled(_at, next)) return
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
                        const seen = new MutationObserver(measure)
                        seen.observe(host, { attributes: true, attributeFilter: ['style', 'class'] })
                        window.addEventListener('resize', measure)
                        return () => (seen.disconnect(), window.removeEventListener('resize', measure))
                },
        }
}
