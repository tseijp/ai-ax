import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BLOCKS, blockCss, blocked, cleared, cssOf, linesOf, painted, shifted, toggled } from '@ai-ax/client-db-share'
import type { Mark } from '@ai-ax/client-db-share'

type Props = Record<string, any>

type Format = (name: string, value?: string) => void

interface Edit {
        text: string
        marks: Mark[]
        start: number
        stop: number
        turn: number
}

const _TOGGLES = ['bold', 'italic', 'underline', 'strike', 'code']

const _LISTS: Record<string, string> = { bullet: 'disc', number: 'decimal' }

let _format: Format | null = null

const _sizeOf = (line: Element) => line.textContent?.length ?? 0

const _textOf = (root: HTMLElement) => (root.children.length ? Array.from(root.children).map((line) => line.textContent ?? '').join('\n') : (root.textContent ?? ''))

const _offsetOf = (root: HTMLElement, node: Node, at: number): number => {
        const lines = Array.from(root.children)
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
        for (const line of Array.from(root.children)) {
                if (rest <= _sizeOf(line)) return _within(line, rest)
                rest -= _sizeOf(line) + 1
        }
        return [root, root.childNodes.length]
}

const _picked = (root: HTMLElement | null, fallback: [number, number]): [number, number] => {
        const found = getSelection()
        const range = found?.rangeCount ? found.getRangeAt(0) : null
        if (!root || !range || !root.contains(range.startContainer)) return fallback
        return [_offsetOf(root, range.startContainer, range.startOffset), _offsetOf(root, range.endContainer, range.endOffset)]
}

const _marked = ({ text, marks }: Edit, start: number, stop: number, name: string, value?: string): Mark[] => {
        if (name === 'clear') return cleared(marks, start, stop)
        if (BLOCKS.includes(name)) return blocked(text, marks, start, stop, name, value ?? '')
        return _TOGGLES.includes(name) && value === undefined ? toggled(marks, start, stop, name) : painted(marks, start, stop, name, value ?? '')
}

export const aim = (format: Format | null) => void (_format = format)

export const format: Format = (name, value) => void _format?.(name, value)

export const Text = ({ text = '', marks = [], className, line, live = false }: Props) => (
        <>
                {linesOf(text, marks).map((row) => (
                        <div key={row.from} data-part="rich-line" data-heading={row.block.heading} className={line} style={{ ...blockCss(row.block), ...(row.block.list ? { display: 'list-item', listStyleType: _LISTS[row.block.list], marginLeft: 24 } : {}) }}>
                                {row.spans.map((span) => {
                                        const names = Object.keys(span.marks)
                                        const shared = { 'data-mark': names.join(' ') || undefined, className: names.length ? className : undefined, style: cssOf(span.marks) }
                                        if (span.text === '') return <br key={span.from} />
                                        if (span.marks.link && !live) return <a key={span.from} href={span.marks.link} {...shared}>{span.text}</a>
                                        return <span key={span.from} {...shared}>{span.text}</span>
                                })}
                        </div>
                ))}
        </>
)

export const Rich = ({ text = '', marks = [], live = false, placeholder = '', mark, line, onCommit, onFocus, ...rest }: Props) => {
        const root = useRef<HTMLDivElement>(null)
        const latest = useRef<Format>(() => {})
        const isComposing = useRef(false)
        const range = useRef<[number, number]>([0, 0])
        const [edit, setEdit] = useState<Edit | null>(null)
        const held: Edit = edit ?? { text, marks, start: 0, stop: 0, turn: 0 }
        const onInput = () => {
                const next = _textOf(root.current!)
                const [start, stop] = _picked(root.current, [held.start, held.stop])
                if (!isComposing.current) setEdit({ text: next, marks: shifted(held.marks, held.text, next), start, stop, turn: held.turn + 1 })
        }
        const onPaste = (e: any) => (e.preventDefault(), void document.execCommand('insertText', false, e.clipboardData.getData('text/plain')))
        const onBlur = () => {
                if (edit && (edit.text !== text || JSON.stringify(edit.marks) !== JSON.stringify(marks))) onCommit?.(edit.text, edit.marks)
        }
        latest.current = (name, value) => {
                const [start, stop] = _picked(root.current, range.current)
                setEdit({ ...held, marks: _marked(held, start, stop, name, value), start, stop, turn: held.turn + 1 })
        }
        useEffect(() => setEdit(null), [text, JSON.stringify(marks)])
        useLayoutEffect(() => {
                const found = getSelection()
                const range = document.createRange()
                if (!edit || !root.current || !found) return
                range.setStart(..._pointAt(root.current, edit.start))
                range.setEnd(..._pointAt(root.current, edit.stop))
                root.current.focus({ preventScroll: true })
                found.removeAllRanges()
                found.addRange(range)
        }, [held.turn])
        return (
                <div key={held.turn} ref={root} data-part="rich" data-empty={held.text === ''} data-placeholder={placeholder} contentEditable={live} suppressContentEditableWarning onInput={onInput} onPaste={onPaste} onBlur={onBlur} onCompositionStart={() => void (isComposing.current = true)} onCompositionEnd={() => ((isComposing.current = false), onInput())} onKeyUp={() => void (range.current = _picked(root.current, range.current))} onMouseUp={() => void (range.current = _picked(root.current, range.current))} onFocus={(e) => (aim((name, value) => latest.current(name, value)), onFocus?.(e))} style={{ outline: 'none', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }} {...rest}>
                        <Text text={held.text} marks={held.marks} className={mark} line={line} live={live} />
                </div>
        )
}

export const Tool = ({ name, value, children, ...rest }: Props) => (
        <button data-part="rich-tool" data-name={name} data-value={value} onMouseDown={(e) => e.preventDefault()} onClick={(e) => (e.stopPropagation(), format(name, value))} {...rest}>
                {children}
        </button>
)
