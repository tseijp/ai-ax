import { memo } from 'react'
import { Util, hrefOf, translate } from '@ai-ax/client-share'
import { blockCss, cssOf, linesOf } from '@ai-ax/client-db-executor-dom-touch'

type Props = Record<string, any>

export type Format = (name: string, value?: string) => void

const _LISTS: Record<string, string> = { bullet: 'disc', number: 'decimal' }

let _format: Format | null = null

export const aim = (format: Format | null) => void (_format = format)

export const format: Format = (name, value) => void _format?.(name, value)

export const linked = (name: string, value?: string, was = '') => (name === 'link' && value === undefined ? window.prompt(translate(name), was) : value)

const _opened = (link: string) => (e: any) => void ((e.ctrlKey || e.metaKey) && window.open(hrefOf(link), '_blank', 'noopener'))

export const Text = memo(({ text = '', marks = [], line, live = false }: Props) => (
        <>
                {linesOf(text, marks).map((row, at) => (
                        <div key={at} data-part="rich-line" data-heading={row.block.heading} className={line} style={{ ...blockCss(row.block), ...(row.block.list ? { display: 'list-item', listStyleType: _LISTS[row.block.list], marginLeft: 24, counterSet: `list-item ${row.count}` } : {}) }}>
                                {row.spans.map((span, nth) => {
                                        const names = Object.keys(span.marks)
                                        const shared = { 'data-mark': names.join(' ') || undefined, style: cssOf(span.marks) }
                                        if (span.text === '') return <br key={nth} />
                                        if (!span.marks.link) return <span key={nth} {...shared}>{span.text}</span>
                                        if (!live) return <Util.Link key={nth} href={span.marks.link} {...shared}>{span.text}</Util.Link>
                                        return <span key={nth} title={span.marks.link} onClick={_opened(span.marks.link)} {...shared}>{span.text}</span>
                                })}
                        </div>
                ))}
        </>
))

export const Tool = ({ name, value, children, ...rest }: Props) => (
        <button data-part="rich-tool" data-name={name} data-value={value} onMouseDown={(e) => e.preventDefault()} onClick={(e) => (e.stopPropagation(), format(name, value))} {...rest}>
                {children}
        </button>
)
