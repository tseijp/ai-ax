const _sizeOf = (line: Node) => line.textContent?.length ?? 0

const _linesOf = (root: Node) => Array.from(root.childNodes).filter((it) => it.nodeType === Node.ELEMENT_NODE || _sizeOf(it) > 0)

export const textOf = (root: HTMLElement) => _linesOf(root).map((line) => line.textContent ?? '').join('\n')

const _offsetOf = (root: HTMLElement, node: Node, at: number): number => {
        const lines = _linesOf(root)
        const index = node === root ? Math.min(at, lines.length) : lines.findIndex((line) => line.contains(node))
        const before = lines.slice(0, Math.max(0, index)).reduce((sum, line) => sum + _sizeOf(line) + 1, 0)
        const range = document.createRange()
        if (node === root) return Math.max(0, before - Number(index >= lines.length && lines.length > 0))
        if (index < 0) return at
        range.selectNodeContents(lines[index])
        range.setEnd(node, at)
        return before + range.toString().length
}

const _within = (line: Node, rest: number): [Node, number] => {
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
        let left = rest
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                if (left <= node.textContent!.length) return [node, left]
                left -= node.textContent!.length
        }
        return [line, 0]
}

const _pointAt = (root: HTMLElement, offset: number): [Node, number] => {
        let rest = offset
        for (const line of _linesOf(root)) {
                if (rest <= _sizeOf(line)) return _within(line, rest)
                rest -= _sizeOf(line) + 1
        }
        return [root, root.childNodes.length]
}

export const pickedOf = (root: HTMLElement | null, fallback: [number, number]): [number, number] => {
        const found = getSelection()
        const range = found?.rangeCount ? found.getRangeAt(0) : null
        if (!root || !range || !root.contains(range.startContainer)) return fallback
        return [_offsetOf(root, range.startContainer, range.startOffset), _offsetOf(root, range.endContainer, range.endOffset)]
}

export const select = (root: HTMLElement, start: number, stop: number) => {
        root.focus({ preventScroll: true })
        getSelection()?.setBaseAndExtent(..._pointAt(root, start), ..._pointAt(root, stop))
}
