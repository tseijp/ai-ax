import { Util, cx, fire, part, useSnap } from '@ai-ax/client-share'
import { AREA, isDrive } from '@ai-ax/client-r2-share'
import { crumbsOf, listRows, optionsOf, suggestRows, tabsOf } from '@ai-ax/client-r2-executor-dom-rows'
import { Row, drawn } from './row.tsx'
import type { ReactNode } from 'react'
import type { Node } from '@ai-ax/client-r2-share'

type Props = Record<string, any>

type Each<T> = { children: (item: T) => ReactNode }

interface Seg {
        text: string
        path: string
        isLast: boolean
}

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

const _Steps = ({ steps, item, step, children, ...rest }: Props) => (
        <div data-part="steps" {...rest}>
                {steps.map(([label, click]: [string, (() => any)?], at: number) => (
                        <span key={at} data-part="step" data-last={at === steps.length - 1} className={item}>
                                <button disabled={at === steps.length - 1} title={label} onClick={() => void click?.()} className={step}>
                                        {label}
                                </button>
                        </span>
                ))}
                {children}
        </div>
)

// @MEMO Tabs の先頭の空の要素 (幅 = 全ての tab を並べたときの幅) を消さないこと。Tabs を flex item の中に置くと、この幅を希望して、足りなければ縮む。利用側はその縮んだ幅を room として渡す (隣の要素の幅を測らずに、入るだけ tab を並べられる)
const _Tabs = ({ id = 'tabs', names, value, room, spare = 0, pick, move, tab, more, panel, chip, after, children, ...rest }: Props) => {
        const [[from, to, isWide, ideal, wide], widths] = tabsOf(names, value, room, spare)
        const popup = (trigger: ReactNode) => (
                <Util.Popup id={id} align="left" panel={panel} style={{ position: 'relative', display: 'flex', height: '100%' }}>
                        {trigger}
                        {children}
                </Util.Popup>
        )
        return (
                <span data-part="tabs" data-wide={!!isWide} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}>
                        <span style={{ flex: 'none', width: ideal, height: 0 }} />
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                                {!isWide && popup(chip)}
                                {!!isWide && (
                                        <span data-part="tabs-strip" {...rest}>
                                                {names.slice(from, to).map((name: string, order: number) => (
                                                        <Util.Order key={name} id={name} next={names[from + order + 1]} kind="page" isRow onMove={move} draggable={!!move} style={{ flex: 'none', height: '100%', width: widths[from + order] }}>
                                                                <button data-part="tab" data-on={name === value} title={name} onClick={() => void pick(name)} className={tab} style={{ width: '100%' }}>
                                                                        {name}
                                                                </button>
                                                        </Util.Order>
                                                ))}
                                                {to - from < names.length && popup(<button data-part="tab-more" className={more} style={{ flex: 'none', width: wide }}>{`+${names.length - (to - from)}`}</button>)}
                                        </span>
                                )}
                                {after}
                        </span>
                </span>
        )
}

const _Pinned = ({ children }: Each<Node>) => <>{drawn(suggestRows(useSnap(), Date.now()), children)}</>

const _List = ({ children }: Each<Node>) => <>{drawn(listRows(useSnap(), Date.now()), children)}</>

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

export const Main = Object.assign(_Main, { Head: part('main-head'), Breadcrumb: _Breadcrumb, Steps: _Steps, Tabs: _Tabs, Band: part('main-band', 'section'), Pinned: _Pinned, Options: _Options, Search: _Search, List: _List, Item: Row, CheckAll: _CheckAll, Empty: _Empty, Canvas: part('main-canvas') })

export const Preview = Object.assign(_Preview, { Head: part('preview-head') })
