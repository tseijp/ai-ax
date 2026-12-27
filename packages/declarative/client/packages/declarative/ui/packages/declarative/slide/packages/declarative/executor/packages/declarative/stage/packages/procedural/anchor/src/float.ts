const _clipOf = (el: Element | null): Element | null => (!el || getComputedStyle(el).overflow !== 'visible' ? el : _clipOf(el.parentElement))

// @MEMO toolbar の位置は画面の px で返すこと (toolbar は body へ portal で描く)。zoom の中の px に直すと、縮小 / 拡大した page で toolbar がずれる
const _floated = (box: number[], size: number[], frame: number[], gap: number, band: number): number[] | null => {
        const [left, right] = [frame[0] + gap, frame[2] - gap]
        const above = Math.max(box[1], frame[1]) - size[1] - gap
        const below = Math.min(box[3] + gap, frame[3] - size[1] - gap)
        if (box[3] <= frame[1] || box[1] >= frame[3] || box[2] <= frame[0] || box[0] >= frame[2]) return null
        const [x, wide] = [Math.max(left, Math.min(box[0], right - size[0])), Math.max(0, right - left)]
        if (band > 0) return [x, Math.max(0, frame[1] + band - size[1]), 0, wide]
        return [x, above < 0 ? below : above, Number(above < 0), wide]
}

export const floatOf = (id: string, gap: number, band: number): number[] | null => {
        const host = document.querySelector(`[data-float-anchor="${id}"]`)?.parentElement ?? null
        const node = document.querySelector(`[data-float="${id}"]`) as HTMLElement | null
        const [box, frame] = [host?.getBoundingClientRect(), _clipOf(host?.parentElement ?? null)?.getBoundingClientRect()]
        if (!box || !node) return null
        return _floated([box.left, box.top, box.right, box.bottom], [node.offsetWidth, node.offsetHeight], [Math.max(0, frame?.left ?? 0), Math.max(0, frame?.top ?? 0), Math.min(window.innerWidth, frame?.right ?? window.innerWidth), Math.min(window.innerHeight, frame?.bottom ?? window.innerHeight)], gap, band)
}
