import { fire, useScope } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-drive-share'
import type { Node } from '@ai-ax/client-ui-drive-share'

type Props = Record<string, any>

const _isControl = (e: any) => !!e.target?.closest?.('button, a, input, label')

export const Row = ({ zone = 'tree', children, ...rest }: Props) => {
        const node: Node = useScope().node
        const isTarget = node.isFolder && !node.trashed
        const send = (type: string) => (e: any) => {
                if (_isControl(e)) return
                e.stopPropagation()
                void fire(AREA, { type, zone, id: node.id, isFolder: node.isFolder })
        }
        const context = (e: any) => (e.preventDefault(), e.stopPropagation(), void fire(AREA, { type: 'context', id: `${zone}:${node.id}`, x: e.clientX, y: e.clientY }))
        return (
                <div data-part="row" data-zone={zone} data-grab={node.trashed ? undefined : node.id} data-drop={isTarget ? node.id : zone === 'tree' ? node.parent : undefined} data-drop-mark={isTarget ? node.id : undefined} data-active={node.isActive} data-open={node.isOpen} data-depth={node.depth} onClick={send('click')} onDoubleClick={send('dblclick')} onContextMenu={context} {...rest}>
                        {children}
                </div>
        )
}
