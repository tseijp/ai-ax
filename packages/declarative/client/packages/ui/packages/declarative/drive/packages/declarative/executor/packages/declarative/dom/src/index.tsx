import { useEffect } from 'react'
import { Scope, fire, part, useSnap } from '@ai-ax/client-ui-share'
import { AREA, localOf } from '@ai-ax/client-ui-drive-share'
import { kindRows, treeRows, usageOf } from '@ai-ax/client-ui-drive-executor-dom-rows'
import type { ReactNode } from 'react'
import type { Node } from '@ai-ax/client-ui-drive-share'

import { Row } from './row.tsx'

export { Main, Preview } from './main.tsx'

type Props = Record<string, any>

const _Layout = ({ children, onClick, ...rest }: Props) => {
        const { isDrawer } = localOf(useSnap())
        const onKey = (e: KeyboardEvent) => void fire(AREA, { type: 'key', key: e.key, meta: e.metaKey || e.ctrlKey, shift: e.shiftKey })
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
        return (
                <>
                        {rows.map((node) => (
                                <Scope.Provider key={node.id} value={{ node }}>
                                        {children(node)}
                                </Scope.Provider>
                        ))}
                </>
        )
}

export const Layout = Object.assign(_Layout, { Scrim: _Scrim })

export const Left = Object.assign(_Left, { Head: part('left-head'), Main: part('left-main'), Foot: part('left-foot'), Abs: part('left-abs'), Usage: _Usage })

export const Tree = Object.assign(_Tree, { Item: Row, Left: part('tree-left'), Right: part('tree-right') })
