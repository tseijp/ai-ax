import { useEffect } from 'react'
import { fire, part, snap, useSnap } from '@ai-ax/client-share'
import { AREA, localOf } from '@ai-ax/client-r2-share'
import { kindRows, treeRows, usageOf } from '@ai-ax/client-r2-executor-dom-rows'
import type { ReactNode } from 'react'
import type { Node } from '@ai-ax/client-r2-share'

import { Row, drawn, idsOf, spanOf } from './row.tsx'

export { Main, Preview } from './main.tsx'

type Props = Record<string, any>

const _FIELDS = 'input, textarea, [contenteditable=true]'

const _Layout = ({ children, onClick, ...rest }: Props) => {
        const { isDrawer } = localOf(useSnap())
        const isTyping = (e: KeyboardEvent) => e.key !== 'Escape' && !!(e.target as HTMLElement).closest?.(e.key === 'Enter' ? `${_FIELDS}, button, a` : _FIELDS)
        const onKey = (e: KeyboardEvent) => {
                const [{ picked = '', file = '' }, isSave] = [snap(), (e.metaKey || e.ctrlKey) && e.key === 's']
                const isMade = !isTyping(e) && fire(AREA, { type: 'key', key: e.key, meta: e.metaKey || e.ctrlKey, shift: e.shiftKey, alt: e.altKey, id: picked, rows: file === '' ? idsOf() : [], span: spanOf() })
                if (isSave || (isMade && e.key !== 'Escape')) e.preventDefault()
        }
        useEffect(() => (window.addEventListener('keydown', onKey), () => window.removeEventListener('keydown', onKey)), [])
        return (
                <div data-part="layout" data-drawer={isDrawer} onClick={(e) => (void fire(AREA, { type: 'close' }), onClick?.(e))} {...rest}>
                        {children}
                </div>
        )
}

const _Scrim = (props: Props) => (localOf(useSnap()).isDrawer ? <div data-part="scrim" {...props} /> : null)

const _Left = ({ children, ...rest }: Props) => {
        const snap = useSnap()
        const press = (e: any) => (e.stopPropagation(), snap.menu && void fire(AREA, { type: 'menu', id: snap.menu }))
        return (
                <nav data-part="left" data-open={snap.bar !== false} data-drawer={localOf(snap).isDrawer} data-drop-scope="" onClick={press} {...rest}>
                        {children}
                </nav>
        )
}

const _Usage = ({ children }: { children: (usage: ReturnType<typeof usageOf>) => ReactNode }) => <>{children(usageOf(useSnap().storage))}</>

const _Tree = ({ root = '', kind = '', children }: { root?: string; kind?: string; children: (node: Node) => ReactNode }) => {
        const snap = useSnap()
        const rows = kind ? kindRows(snap, Date.now(), kind) : treeRows(snap, Date.now(), root, 1)
        return <>{drawn(rows, children)}</>
}

export const Layout = Object.assign(_Layout, { Scrim: _Scrim })

export const Left = Object.assign(_Left, { Head: part('left-head'), Main: part('left-main'), Foot: part('left-foot'), Abs: part('left-abs'), Usage: _Usage })

export const Tree = Object.assign(_Tree, { Item: Row, Left: part('tree-left'), Right: part('tree-right') })
