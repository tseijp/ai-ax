import { useState } from 'react'

type Props = Record<string, any>

const _TYPE = 'application/x-order'

const _INK = '#4185f4'

const _MARK = { position: 'absolute', pointerEvents: 'none', background: _INK } as const

const _EDGES: Record<string, Props> = {
        before: { left: 0, right: 0, top: -1, height: 2 },
        after: { left: 0, right: 0, bottom: -1, height: 2 },
        'before-row': { top: 0, bottom: 0, left: 0, width: 2 },
        'after-row': { top: 0, bottom: 0, right: 0, width: 2 },
        into: { inset: 0, borderRadius: 8, background: 'none', boxShadow: `inset 0 0 0 2px ${_INK}` },
}

export const Order = ({ id, next, kind = 'row', isNest = false, isRow = false, onMove, style, children, ...rest }: Props) => {
        const [edge, setEdge] = useState('')
        const type = `${_TYPE}-${kind}`
        const edgeOf = (e: any) => {
                const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
                const at = isRow ? (e.clientX - left) / width : (e.clientY - top) / height
                if (isNest && at > 0.3 && at < 0.7) return 'into'
                return at < 0.5 ? 'before' : 'after'
        }
        const over = (e: any) => {
                if (!e.dataTransfer.types.includes(type)) return
                e.preventDefault()
                e.stopPropagation()
                setEdge(edgeOf(e))
        }
        const drop = (e: any) => {
                const from = e.dataTransfer.getData(type)
                if (!edge) return
                e.preventDefault()
                e.stopPropagation()
                setEdge('')
                if (from !== id) onMove(from, edge === 'into' ? { parent: id } : { before: edge === 'before' ? id : next })
        }
        return (
                <div data-part="order" draggable onDragStart={(e) => (e.stopPropagation(), e.dataTransfer.setData(type, id))} onDragOver={over} onDragLeave={(e) => e.currentTarget.contains(e.relatedTarget as Node) || setEdge('')} onDrop={drop} style={{ position: 'relative', ...style }} {...rest}>
                        {children}
                        {edge !== '' && <i data-part="order-mark" style={{ ..._MARK, ..._EDGES[isRow ? `${edge}-row` : edge] }} />}
                </div>
        )
}
