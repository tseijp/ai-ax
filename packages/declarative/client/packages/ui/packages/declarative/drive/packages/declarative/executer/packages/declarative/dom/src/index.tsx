import { useEffect, useMemo } from 'react'
import { dropEvent } from '@ai-ax/share'
import { Scope, cx, fire, part, useScope, useSnap } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-drive-share'
import { crumbsOf, entriesOf, rowsOf } from '@ai-ax/client-ui-drive-executer-dom-procedural-rows'
import type { ReactNode } from 'react'
import type { Node } from '@ai-ax/client-ui-drive-share'

type Props = Record<string, any>

const _stop = (e: any) => e.stopPropagation()

const _Layout = ({ children, onFiles, ...rest }: Props) => {
        const drop = useMemo(() => dropEvent(() => drop.isDropEnd && drop.event?.type === 'drop' && onFiles?.(drop.event.dataTransfer?.files)), [onFiles])
        const onKey = (e: KeyboardEvent) => void fire(AREA, { type: 'key', key: e.key, meta: e.metaKey || e.ctrlKey, shift: e.shiftKey })
        useEffect(() => (window.addEventListener('keydown', onKey), () => window.removeEventListener('keydown', onKey)), [])
        return (
                <div data-part="layout" ref={drop.ref} onClick={() => void fire(AREA, { type: 'close' })} {...rest}>
                        {children}
                </div>
        )
}

const _Left = ({ children, ...rest }: Props) => (
        <nav data-part="left" data-open={useSnap().bar !== false} onClick={_stop} {...rest}>
                {children}
        </nav>
)

const _Tree = ({ from = 'files/', root = '', call, children, ...rest }: Props & { children: (node: Node) => ReactNode }) => {
        const snap = useSnap()
        const active = snap.mode ? '' : (snap.picked || snap.folder)
        return (
                <div data-part="tree" {...rest}>
                        {rowsOf(entriesOf(snap, from), snap.expand, root, active).map((node) => (
                                <Scope.Provider key={node.id} value={{ node, call }}>
                                        {children(node)}
                                </Scope.Provider>
                        ))}
                </div>
        )
}

const _Item = ({ children, className, call, ...rest }: Props) => {
        const scope = useScope()
        const node: Node | undefined = scope.node
        const send = (type: string) => (e: any) => (_stop(e), node && void fire(AREA, { type, id: node.id, isFolder: node.isFolder, call: call ?? scope.call }))
        return (
                <div data-part="item" data-active={!!node?.isActive} data-open={!!node?.isOpen} data-depth={node?.depth ?? 0} className={className} onClick={send('click')} onDoubleClick={send('dblclick')} {...rest}>
                        {children}
                </div>
        )
}

const _Breadcrumb = ({ home = '', children, ...rest }: Props & { children: (seg: { text: string; path: string }) => ReactNode }) => {
        const { folder = '' } = useSnap()
        return (
                <div data-part="breadcrumb" {...rest}>
                        {crumbsOf(folder, home).map((seg) => (
                                <span key={seg.path} data-part="crumb" data-last={seg.path === folder} onClick={() => void fire(AREA, { type: 'crumb', path: seg.path })}>
                                        {children(seg)}
                                </span>
                        ))}
                </div>
        )
}

const _Search = ({ className, placeholder, ...rest }: Props) => <input data-part="search" className={className} placeholder={placeholder} value={useSnap().query ?? ''} onChange={(e) => void fire(AREA, { type: 'search', text: e.target.value })} {...rest} />

const _Preview = ({ children, className, ...rest }: Props) => (useSnap().preview ? <div data-part="preview" className={cx(className)} {...rest}>{children}</div> : null)

const _Band = ({ children, ...rest }: Props) => (useSnap().band === false ? null : <section data-part="band" {...rest}>{children}</section>)

export const Layout = _Layout

export const Left = Object.assign(_Left, { Head: part('left-head'), Main: part('left-main'), Foot: part('left-foot'), Abs: part('left-abs') })

export const Tree = Object.assign(_Tree, { Item: _Item, Left: part('tree-left'), Right: part('tree-right') })

export const Main = Object.assign(part('main', 'main'), { Head: part('main-head'), Breadcrumb: _Breadcrumb, Band: _Band, Pinned: part('main-pinned'), Search: _Search, Canvas: part('main-canvas') })

export const Preview = Object.assign(_Preview, { Head: part('preview-head') })
