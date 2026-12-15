import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { TRACKS, fit, flow, gapOf, itemsOf, kidsOf, sectionsOf } from '@ai-ax/share'
import { Scope, fire, useScope, useSnap } from '@ai-ax/client-share'
import { createFloat } from '@ai-ax/client-ui-slide-executor-dom-float'
import { lanesOf, sheetOf } from '@ai-ax/client-ui-slide-executor-dom-frame'
import { createSide } from '@ai-ax/client-ui-slide-executor-dom-side'
import { AREA, localOf } from '@ai-ax/client-ui-slide-share'
import type { ReactNode } from 'react'

type Props = Record<string, any>

type Each = { children: (entry: any) => ReactNode }

const _stop = (e: any) => e.stopPropagation()

const _TOUCH = { touchAction: 'none' as const }

const _useWidth = (margin = 0): [ref: any, width: number] => {
        const ref = useRef<HTMLDivElement>(null)
        const [width, setWidth] = useState(0)
        useEffect(() => {
                const box = new ResizeObserver(() => setWidth(Math.max(0, (ref.current?.clientWidth ?? 0) - margin)))
                box.observe(ref.current!)
                return () => box.disconnect()
        }, [margin])
        return [ref, width]
}

const _Page = ({ page, cols = TRACKS, live = false, children, ...rest }: Props) => {
        const { isRotated = false } = useScope()
        return (
                <Scope.Provider value={{ page, cols, isLive: live, isRotated }}>
                        <div data-part="slide-page" data-page={page} data-live={live} data-cols={cols} {...rest}>
                                {children}
                        </div>
                </Scope.Provider>
        )
}

const _Sections = ({ children }: Each) => {
        const scope = useScope()
        const snap = useSnap()
        return (
                <>
                        {sectionsOf(snap, scope.page).map((section) => (
                                <Scope.Provider key={section.id} value={{ ...scope, section }}>
                                        {children(section)}
                                </Scope.Provider>
                        ))}
                </>
        )
}

const _Section = ({ children, ...rest }: Props) => {
        const scope = useScope()
        const { section, page, isLive } = scope
        const snap = useSnap()
        const [isOver, setOver] = useState(false)
        const isActive = isLive && snap.page === page && snap.active === section.id
        const click = (e: any) => (_stop(e), void fire(AREA, { type: 'active', id: section.id, page }))
        return (
                <section data-part="slide-section" data-sec={section.id} data-style={section.style} data-active={isActive} data-bare={isActive && !snap.selected} onClick={isLive ? click : undefined} onMouseEnter={() => setOver(true)} onMouseLeave={() => setOver(false)} {...rest}>
                        <Scope.Provider value={{ ...scope, isShown: isOver || isActive }}>{children}</Scope.Provider>
                </section>
        )
}

const _Grid = ({ children, style, ...rest }: Props & Each) => {
        const scope = useScope()
        const items = itemsOf(useSnap(), scope.page, scope.section.id)
        const base = flow(items)
        const places = fit(base, scope.cols)
        const isShrunk = scope.cols < TRACKS
        const [gap, pad] = gapOf(scope.cols)
        return (
                <div data-part="slide-grid" data-container={scope.section.id} data-tracks={isShrunk ? scope.cols : undefined} style={{ display: 'grid', alignItems: 'start', gridTemplateColumns: `repeat(${isShrunk ? scope.cols * 2 : scope.cols}, minmax(0, 1fr))`, columnGap: gap, paddingLeft: pad, paddingRight: pad, ...style }} {...rest}>
                        {items.map((item, at) => (
                                <Scope.Provider key={item.id} value={{ ...scope, item, itemKey: `${scope.section.id}:${item.id}`, place: places[at], gspan: base[at].span, parentKey: '' }}>
                                        {children(item)}
                                </Scope.Provider>
                        ))}
                </div>
        )
}

const _Group = ({ children, ...rest }: Props & Each) => {
        const scope = useScope()
        const kids = kidsOf(useSnap(), scope.page, scope.section.id, scope.item.id)
        return (
                <div data-part="slide-group" data-container={scope.itemKey} data-closed={!!scope.item.closed} {...rest}>
                        {kids.map((kid, at) => (
                                <Scope.Provider key={kid.id} value={{ ...scope, item: kid, itemKey: `${scope.itemKey}:${kid.id}`, place: null, parentKey: scope.itemKey, isFirst: at === 0 }}>
                                        {children(kid)}
                                </Scope.Provider>
                        ))}
                </div>
        )
}

const _Item = ({ children, style, ...rest }: Props) => {
        const { item, itemKey, place, parentKey, gspan = TRACKS, cols, page, isLive, isFirst } = useScope()
        const snap = useSnap()
        const picked: string = isLive && snap.page === page ? (snap.selected ?? '') : ''
        const ghost = localOf(snap).ghost
        const width = parentKey ? (item.span ? `${(Math.min(item.span, gspan) / gspan) * 100}%` : '100%') : undefined
        const state = { item, key: itemKey, isSelected: picked === itemKey, isHeld: !!parentKey && picked === parentKey && !!isFirst, isLocked: cols < TRACKS, height: ghost?.id === itemKey ? ghost.height : item.height }
        const pick = (e: any) => (_stop(e), void fire(AREA, { type: 'select', id: itemKey, page }))
        return (
                <div data-part="slide-item" data-eid={item.id} data-key={itemKey} data-kind={item.kind} data-selected={state.isSelected} data-locked={state.isLocked ? '' : undefined} {...(state.isSelected ? { 'data-keep-select': '' } : {})} style={{ position: 'relative', minWidth: 0, width, gridColumn: place ? `${place.start + 1} / span ${place.span}` : undefined, ...style }} onClick={isLive ? pick : undefined} {...rest}>
                        {typeof children === 'function' ? children(state) : children}
                </div>
        )
}

// @MEMO Float を zoom する要素の中に描かないこと (body へ portal で描く)。中に描くと page の縮小で toolbar も小さくなり操作できない。90 度回転した拡大表示 (isRotated) の間だけは portal にしない (画面の座標と回転した座標がずれる)
const _Float = ({ children, gap = 8, style, ...rest }: Props) => {
        const { isRotated } = useScope()
        const id = useId()
        const anchor = useRef<HTMLSpanElement>(null)
        const float = useMemo(() => createFloat(id, gap), [id, gap])
        const at = useSyncExternalStore(float.subscribe, float.snap)
        const marks = { 'data-part': 'slide-float', 'data-float': id, 'data-keep-select': '', onClick: _stop, onPointerDown: _stop }
        useLayoutEffect(float.measure)
        useEffect(() => {
                const host = anchor.current?.parentElement
                return host ? float.mount(host) : undefined
        }, [float, isRotated])
        if (isRotated) return <div {...marks} style={{ position: 'absolute', left: 0, bottom: '100%', marginBottom: gap, zIndex: 20, width: 'max-content', maxWidth: '92dvh', pointerEvents: 'auto', ...style }} {...rest}>{children}</div>
        return (
                <>
                        <span ref={anchor} data-part="slide-float-anchor" data-float-anchor={id} style={{ display: 'none' }} />
                        {createPortal(<div {...marks} data-below={!!at?.[2]} style={{ position: 'fixed', left: at?.[0] ?? 0, top: at?.[1] ?? 0, zIndex: 20, width: 'max-content', maxWidth: at?.[3] || undefined, visibility: at ? 'visible' : 'hidden', ...style }} {...rest}>{children}</div>, document.body)}
                </>
        )
}

const _Side = ({ edge = 'right', gap = 4, children, style, ...rest }: Props) => {
        const { isShown, isRotated } = useScope()
        const id = useId()
        const anchor = useRef<HTMLSpanElement>(null)
        const side = useMemo(() => createSide(id, edge, gap), [id, edge, gap])
        const at = useSyncExternalStore(side.subscribe, side.snap)
        const marks = { 'data-part': 'slide-side', 'data-side': id, 'data-keep-select': '', onClick: _stop }
        useLayoutEffect(() => side.measure(!!isShown && !isRotated))
        useEffect(() => {
                const host = anchor.current?.closest('[data-sec]')
                return host ? side.mount(host) : undefined
        }, [side, isShown, isRotated])
        if (!isShown) return null
        if (isRotated) return <div {...marks} style={{ position: 'absolute', top: '50%', [edge]: gap, transform: 'translateY(-50%)', zIndex: 20, ...style }} {...rest}>{children}</div>
        return (
                <>
                        <span ref={anchor} data-part="slide-side-anchor" data-side-anchor={id} style={{ display: 'none' }} />
                        {createPortal(<div {...marks} style={{ position: 'fixed', left: at?.[0] ?? 0, top: at?.[1] ?? 0, zIndex: 20, visibility: at ? 'visible' : 'hidden', ...style }} {...rest}>{children}</div>, document.body)}
                </>
        )
}

const _useTall = (): [ref: any, tall: number] => {
        const ref = useRef<HTMLDivElement>(null)
        const [tall, setTall] = useState(0)
        useEffect(() => {
                const box = new ResizeObserver(() => setTall(ref.current?.offsetHeight ?? 0))
                box.observe(ref.current!)
                return () => box.disconnect()
        }, [])
        return [ref, tall]
}

// @MEMO Frame は page を zoom ではなく transform: scale で縮小 / 拡大すること。zoom は中の input の font-size を 16px 未満にし、iOS が focus 時に画面を拡大する。transform は layout の大きさを変えないので、外側の holder に縮尺後の幅と高さ (sheet の高さを測った値) を持たせる
const _Frame = ({ cols = TRACKS, margin = 0, isFixed = false, scale, sheet, children, ...rest }: Props) => {
        const [ref, room] = _useWidth(margin)
        const [inner, tall] = _useTall()
        const [wide, fit] = sheetOf(cols, room, isFixed)
        const zoom: number = scale ?? fit
        const isSized = room > 0 || scale !== undefined
        return (
                <div ref={ref} data-part="slide-frame" {...rest}>
                        <div data-part="slide-holder" style={{ width: isSized ? wide * zoom : undefined, height: tall > 0 ? tall * zoom : undefined, marginLeft: 'auto', marginRight: 'auto' }}>
                                <div ref={inner} data-part="slide-sheet" className={sheet} style={{ width: isSized ? wide : undefined, transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
                                        {children}
                                </div>
                        </div>
                </div>
        )
}

const _Fit = ({ children, ...rest }: Props & { children: (width: number) => ReactNode }) => {
        const [ref, width] = _useWidth()
        return (
                <div ref={ref} data-part="slide-fit" {...rest}>
                        {children(width)}
                </div>
        )
}

const _Masonry = ({ count, min = 0, gap = 16, children, ...rest }: Props & { children: (at: number, wide: number) => ReactNode }) => {
        const [ref, width] = _useWidth()
        const [lanes, wide] = lanesOf(count, width, min, gap)
        return (
                <div ref={ref} data-part="slide-masonry" {...rest}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap }}>
                                {Array.from({ length: lanes }, (_, lane) => (
                                        <div key={lane} style={{ display: 'flex', flex: '1 1 0', flexDirection: 'column', gap, minWidth: 0 }}>
                                                {Array.from({ length: Math.ceil((count - lane) / lanes) }, (_, order) => children(lane + order * lanes, wide))}
                                        </div>
                                ))}
                        </div>
                </div>
        )
}

const _Zoom = ({ children, style, ...rest }: Props) => {
        useEffect(() => (void fire(AREA, { type: 'lens', isRotated: true }), () => void fire(AREA, { type: 'lens', isRotated: false })), [])
        return (
                <div data-part="slide-zoom" data-zoom="" style={{ position: 'fixed', left: 0, top: 0, width: '100dvh', height: '100dvw', transformOrigin: 'top left', transform: 'rotate(90deg) translateY(-100%)', overflowY: 'auto', ...style }} {...rest}>
                        <Scope.Provider value={{ isRotated: true }}>{children}</Scope.Provider>
                </div>
        )
}

const _mark = (name: string, marks: Props) => ({ style, ...rest }: Props) => <span data-part={name} {...marks} style={{ ..._TOUCH, ...style }} onClick={_stop} {...rest} />

const _Handle = ({ edge, style, ...rest }: Props) => <span data-part="slide-handle" data-handle={edge} style={{ ..._TOUCH, ...style }} onClick={_stop} {...rest} />

const _Body = (props: Props) => <div data-part="slide-body" data-body="" {...props} />

export const Slide = Object.assign(_Page, { Sections: _Sections, Section: _Section, Grid: _Grid, Group: _Group, Item: _Item, Grip: _mark('slide-grip', { 'data-grip': '' }), Rail: _mark('slide-rail', { 'data-sgrip': '' }), Handle: _Handle, Body: _Body, Float: _Float, Side: _Side, Frame: _Frame, Fit: _Fit, Masonry: _Masonry, Zoom: _Zoom })
