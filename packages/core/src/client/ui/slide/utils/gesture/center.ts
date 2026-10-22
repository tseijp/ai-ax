import { ptOf, rectOf } from './guide'
export const watchVisibleCenter = (node: HTMLElement | null, pin: HTMLElement | null): (() => void) => {
        if (!node || !pin) return () => {}
        const apply = (top: number) => (pin.style.top = `${top}px`) // @MEMO scroll ごとの追従は React state を経由せず style へ直接書く (state にすると可視中の全 section が毎 frame 再描画される)
        const update = () => {
                const r = rectOf(node)
                const [, y1] = ptOf(0, 0)
                const [, y2] = ptOf(window.innerWidth, window.innerHeight)
                const top = Math.max(r.top, Math.min(y1, y2))
                const bottom = Math.min(r.bottom, Math.max(y1, y2))
                if (bottom <= top) return apply(r.height / 2)
                apply((top + bottom) / 2 - r.top)
        }
        update()
        window.addEventListener('scroll', update, true)
        window.addEventListener('resize', update)
        return () => {
                window.removeEventListener('scroll', update, true)
                window.removeEventListener('resize', update)
        }
}
