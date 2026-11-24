import { Scope, cx, fire, part, useSnap } from '@ai-ax/client-ui-share'
import { AREA, isDrive } from '@ai-ax/client-ui-drive-share'
import { crumbsOf, listRows, optionsOf, suggestRows } from '@ai-ax/client-ui-drive-executer-dom-rows'
import { Row } from './row.tsx'
import type { ReactNode } from 'react'
import type { Node } from '@ai-ax/client-ui-drive-share'

type Props = Record<string, any>

type Each<T> = { children: (item: T) => ReactNode }

interface Seg {
        text: string
        path: string
        isLast: boolean
}

const _nodes = (rows: Node[], children: (node: Node) => ReactNode) =>
        rows.map((node) => (
                <Scope.Provider key={node.id} value={{ node }}>
                        {children(node)}
                </Scope.Provider>
        ))

const _Main = ({ children, ...rest }: Props) => {
        const { mode = '', folder = '', file = '' } = useSnap()
        const isOpen = file === '' && isDrive(mode)
        return (
                <main data-part="main" data-drop={isOpen ? (mode === '' ? folder : '') : undefined} data-drop-from={mode === '' ? 'tree os' : 'os'} data-drop-scope="" {...rest}>
                        {children}
                </main>
        )
}

const _Breadcrumb = ({ trash = '', item, children, ...rest }: Props & Each<Seg>) => {
        const snap = useSnap()
        const isHome = (snap.mode ?? '') === ''
        return (
                <div data-part="breadcrumb" {...rest}>
                        {crumbsOf(snap, trash).map((seg: Seg) => (
                                <span key={seg.path} data-part="crumb" data-last={seg.isLast} data-drop={isHome ? seg.path : undefined} data-drop-mark={isHome ? seg.path : undefined} className={item} onClick={() => void fire(AREA, { type: 'folder', id: seg.path })}>
                                        {children(seg)}
                                </span>
                        ))}
                </div>
        )
}

const _Pinned = ({ children }: Each<Node>) => <>{_nodes(suggestRows(useSnap(), Date.now()), children)}</>

const _List = ({ children }: Each<Node>) => <>{_nodes(listRows(useSnap(), Date.now()), children)}</>

const _Empty = (props: Props) => (listRows(useSnap(), Date.now()).length === 0 ? <p data-part="main-empty" {...props} /> : null)

const _CheckAll = ({ children, ...rest }: Props) => {
        const rows = listRows(useSnap(), Date.now())
        const check = (e: any) => (e.stopPropagation(), void fire(AREA, { type: 'checkAll', ids: rows.map((node) => node.id) }))
        return (
                <button data-part="main-check" data-on={rows.length > 0 && rows.every((node) => node.isChecked)} onClick={check} {...rest}>
                        {children}
                </button>
        )
}

const _Options = ({ chip, children }: { chip: string } & Each<string>) => <>{optionsOf(useSnap(), chip).map((value) => children(value))}</>

const _Search = (props: Props) => <input data-part="search" value={useSnap().query ?? ''} onChange={(e) => void fire(AREA, { type: 'search', text: e.target.value })} {...props} />

const _Preview = ({ children, className, ...rest }: Props) => (useSnap().preview ? <div data-part="preview" className={cx(className)} {...rest}>{children}</div> : null)

export const Main = Object.assign(_Main, { Head: part('main-head'), Breadcrumb: _Breadcrumb, Band: part('main-band', 'section'), Pinned: _Pinned, Options: _Options, Search: _Search, List: _List, Item: Row, CheckAll: _CheckAll, Empty: _Empty, Canvas: part('main-canvas') })

export const Preview = Object.assign(_Preview, { Head: part('preview-head') })
