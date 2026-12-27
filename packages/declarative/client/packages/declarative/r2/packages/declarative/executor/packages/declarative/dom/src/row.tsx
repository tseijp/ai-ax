import { memo, useRef } from 'react'
import { Scope, fire, snap, useScope } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-r2-share'
import { listRows } from '@ai-ax/client-r2-executor-dom-rows'
import type { ReactNode } from 'react'
import type { Node } from '@ai-ax/client-r2-share'

type Props = Record<string, any>

const _isSame = (was: Props, now: Props) => was.children === now.children && Object.keys({ ...was.node, ...now.node }).every((key) => was.node[key] === now.node[key])

const _Each = memo(({ node, children }: Props) => <Scope.Provider value={{ node }}>{children(node)}</Scope.Provider>, _isSame)

const _isControl = (e: any) => !!e.target?.closest?.('button, a, input, label')

export const drawn = (rows: Node[], children: (node: Node) => ReactNode) => rows.map((node) => <_Each key={node.id} node={node}>{children}</_Each>)

export const idsOf = (): string[] => listRows(snap(), Date.now()).map((node) => node.id)

export const spanOf = () => {
        const tops = [...document.querySelectorAll<HTMLElement>('[data-part=row][data-zone=item]')].map((it) => it.offsetTop)
        return Math.max(1, tops.filter((it) => it === tops[0]).length)
}

export const Row = ({ zone = 'tree', children, ...rest }: Props) => {
        const node: Node = useScope().node
        const isTarget = node.isFolder && !node.trashed
        const hand = useRef('')
        const send = (type: string) => (e: any) => {
                const isCheck = type === 'click' && !!e.target?.closest?.('[data-check]')
                if (_isControl(e) && !isCheck) return
                e.stopPropagation()
                void fire(AREA, { type: isCheck ? 'check' : type, zone, id: node.id, isFolder: node.isFolder, isTouch: hand.current === 'touch', shift: e.shiftKey, meta: e.metaKey || e.ctrlKey, rows: e.shiftKey ? idsOf() : [] })
        }
        const context = (e: any) => (e.preventDefault(), e.stopPropagation(), void fire(AREA, { type: 'context', id: `${zone}:${node.id}`, x: e.clientX, y: e.clientY }))
        return (
                <div data-part="row" data-zone={zone} data-id={node.id} data-grab={node.trashed ? undefined : node.id} data-drop={isTarget ? node.id : zone === 'tree' ? node.parent : undefined} data-drop-mark={isTarget ? node.id : undefined} data-active={node.isActive || node.isChecked} data-open={node.isOpen} data-depth={node.depth} onPointerDownCapture={(e) => void (hand.current = e.pointerType)} onClick={send('click')} onDoubleClick={send('dblclick')} onContextMenu={context} onMouseDown={(e) => void (e.shiftKey && e.preventDefault())} {...rest}>
                        {children}
                </div>
        )
}
