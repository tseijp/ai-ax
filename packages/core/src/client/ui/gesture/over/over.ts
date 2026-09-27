import { hitOf, marksOf } from './hit'
import type { Skip } from './hit'
const OVER = ['outline-2', '-outline-offset-2', 'rounded-lg', 'outline-ink']
export const createOver = () => {
        let _zone = ''
        let _skip: Skip = () => false
        let _hit: Element | null = null
        let _els: Element[] = []
        return {
                begin(zone: string, skip: Skip = () => false) {
                        _zone = zone
                        _skip = skip
                },
                move(x: number, y: number) {
                        const hit = hitOf(x, y, _zone, _skip)
                        if (hit === _hit) return
                        _els.forEach((el) => el.classList.remove(...OVER))
                        _hit = hit
                        _els = hit ? marksOf(hit) : []
                        _els.forEach((el) => el.classList.add(...OVER))
                },
                read() {
                        return _hit?.getAttribute('data-drop') ?? null
                },
                end() {
                        _els.forEach((el) => el.classList.remove(...OVER))
                        _els = []
                        _hit = null
                },
        }
}
export type Over = ReturnType<typeof createOver>
