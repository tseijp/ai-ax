import { linesOf } from '@ai-ax/client-db-executor-dom-touch-ink'
import type { Mark } from '@ai-ax/client-db-executor-dom-touch-ink'

type Rows = ReturnType<typeof linesOf>

const _looksOf = ({ block, count, spans }: Rows[number]) => JSON.stringify([block, count, spans.map((it) => it.marks)])

const _isText = (node: Node, text: string) => (text === '' ? node.nodeName === 'BR' : node.childNodes.length === 1 && node.firstChild!.nodeType === Node.TEXT_NODE && node.textContent === text)

const _isSame = (at: Node, nodes: Node[]) => at.childNodes.length === nodes.length && nodes.every((it, nth) => it === at.childNodes[nth])

const _back = (at: Node, nodes: Node[]) => {
        const _own = new Set(nodes)
        Array.from(at.childNodes).forEach((it) => _own.has(it as Node) || it.remove())
        nodes.forEach((it, nth) => it === at.childNodes[nth] || at.insertBefore(it, at.childNodes[nth] ?? null))
}

// @NOTE React が描いた node と文を記録し、browser が入力した後の DOM が次に描く行と同じかを答える。違うときは、React が差分を描けるように記録した状態へ戻す
export const createView = () => {
        let [_rows, _nodes]: [Rows, Node[][]] = [[], []]
        return {
                drew(root: HTMLElement, { text, marks }: { text: string; marks: Mark[] }) {
                        _rows = linesOf(text, marks)
                        _nodes = Array.from(root.childNodes, (line) => [line, ...line.childNodes])
                },
                isKept(root: HTMLElement, { text, marks }: { text: string; marks: Mark[] }) {
                        const _next = linesOf(text, marks)
                        const _isLine = ([line, ...spans]: Node[], at: number) => _isSame(line, spans) && spans.length === _next[at].spans.length && spans.every((it, nth) => _isText(it, _next[at].spans[nth].text)) && _looksOf(_rows[at]) === _looksOf(_next[at])
                        return _next.length === _nodes.length && _isSame(root, _nodes.map(([line]) => line)) && _nodes.every(_isLine)
                },
                restore(root: HTMLElement) {
                        _back(root, _nodes.map(([line]) => line))
                        _nodes.forEach(([line, ...spans], at) => {
                                _back(line, spans)
                                spans.forEach((it, nth) => _isText(it, _rows[at].spans[nth].text) || (it.textContent = _rows[at].spans[nth].text))
                        })
                },
        }
}
