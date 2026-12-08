const _clipOf = (el: Element | null): Element | null => (!el || getComputedStyle(el).overflow !== 'visible' ? el : _clipOf(el.parentElement))

// @MEMO scale は zoom の倍率。計測値は画面の px、当てる style (translateX / maxWidth) は zoom の中の px なので scale で割る。外すと 100% 以外の倍率で toolbar が枠の外へずれる (200% で左端が -1385px になった)
export const floated = (rect: number[], box: number[], frame: number[] | null, view: number, gap: number, scale: number): [shift: number, isBelow: boolean, room: number] => {
        const [left, right, top] = [Math.max(0, frame?.[0] ?? 0) + gap, Math.min(view, frame?.[2] ?? view) - gap, Math.max(0, frame?.[1] ?? 0)]
        return [Math.max(0, Math.min(box[0] + rect[2] - rect[0] - right, box[0] - left)) / scale, box[1] - (rect[3] - rect[1]) - gap < top, Math.max(0, right - left) / scale]
}

export const floatOf = (id: string, gap: number): [shift: number, isBelow: boolean, room: number] | null => {
        const node = document.querySelector(`[data-float="${id}"]`)
        const host = node?.parentElement ?? null
        const [rect, box, frame] = [node?.getBoundingClientRect(), host?.getBoundingClientRect(), _clipOf(host?.parentElement ?? null)?.getBoundingClientRect()]
        const scale = box && host && host.offsetWidth * host.offsetHeight > 0 ? Math.sqrt((box.width * box.height) / (host.offsetWidth * host.offsetHeight)) : 1
        if (!rect || !box) return null
        return floated([rect.left, rect.top, rect.right, rect.bottom], [box.left, box.top], frame ? [frame.left, frame.top, frame.right] : null, window.innerWidth, gap, scale)
}

// @MEMO settled は計測値を 0.5px の許容つきで比べる。=== の厳密な比較に戻さないこと。item を grip で drag している間は item に小数の translate が付き、toolbar の幅の計測値が自分の translateX に応じて 605.59375 と 605.5938110 の間で入れ替わり続ける。厳密に比べると Float の useLayoutEffect が毎回 setState し、React の "Maximum update depth exceeded" で画面が落ちる
export const settled = (prev: any[], next: any[]): boolean => prev.every((value, order) => (typeof value === 'number' ? Math.abs(value - Number(next[order])) < 0.5 : value === next[order]))
