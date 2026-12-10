const _clipOf = (el: Element | null): Element | null => (!el || getComputedStyle(el).overflow !== 'visible' ? el : _clipOf(el.parentElement))

// @MEMO toolbar の位置は画面の px で返すこと (toolbar は body へ portal で描く)。zoom の中の px に直すと、縮小 / 拡大した page で toolbar がずれる
export const floated = (box: number[], size: number[], frame: number[], gap: number): number[] | null => {
        const [left, right] = [frame[0] + gap, frame[2] - gap]
        const isBelow = box[1] - size[1] - gap < frame[1]
        if (box[3] <= frame[1] || box[1] >= frame[3] || box[2] <= frame[0] || box[0] >= frame[2]) return null
        return [Math.max(left, Math.min(box[0], right - size[0])), isBelow ? box[3] + gap : box[1] - size[1] - gap, Number(isBelow), Math.max(0, right - left)]
}

export const floatOf = (id: string, gap: number): number[] | null => {
        const host = document.querySelector(`[data-float-anchor="${id}"]`)?.parentElement ?? null
        const node = document.querySelector(`[data-float="${id}"]`) as HTMLElement | null
        const [box, frame] = [host?.getBoundingClientRect(), _clipOf(host?.parentElement ?? null)?.getBoundingClientRect()]
        if (!box || !node) return null
        return floated([box.left, box.top, box.right, box.bottom], [node.offsetWidth, node.offsetHeight], [Math.max(0, frame?.left ?? 0), Math.max(0, frame?.top ?? 0), Math.min(window.innerWidth, frame?.right ?? window.innerWidth), Math.min(window.innerHeight, frame?.bottom ?? window.innerHeight)], gap)
}

// @MEMO settled は計測値を 0.5px の許容つきで比べる。=== の厳密な比較に戻さないこと。item を grip で drag している間は item に小数の translate が付き、toolbar の幅の計測値が自分の translateX に応じて 605.59375 と 605.5938110 の間で入れ替わり続ける。厳密に比べると Float の useLayoutEffect が毎回 setState し、React の "Maximum update depth exceeded" で画面が落ちる
export const settled = (prev: number[] | null, next: number[] | null): boolean => (!prev || !next ? prev === next : prev.every((value, order) => Math.abs(value - next[order]) < 0.5))
