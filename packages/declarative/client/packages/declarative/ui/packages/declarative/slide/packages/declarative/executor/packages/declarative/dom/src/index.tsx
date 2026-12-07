import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { TRACKS, fit, floorOf, flow, gapOf, itemsOf, kidsOf, sectionsOf, widthOf } from '@ai-ax/share'
import { Scope, fire, useScope, useSnap } from '@ai-ax/client-share'
import { sideOf } from '@ai-ax/client-ui-slide-executor-dom-side'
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

const _clipOf = (node: HTMLElement | null): HTMLElement | null => (!node || getComputedStyle(node).overflow !== 'visible' ? node : _clipOf(node.parentElement))

const _Float = ({ children, gap = 8, style, ...rest }: Props) => {
        const ref = useRef<HTMLDivElement>(null)
        const [[shift, isBelow, room], setAt] = useState<[number, boolean, number]>([0, false, 0])
        const measure = () => {
                const host = ref.current?.parentElement
                const [rect, box, frame] = [ref.current?.getBoundingClientRect(), host?.getBoundingClientRect(), _clipOf(host?.parentElement ?? null)?.getBoundingClientRect()]
                const [left, right, top] = [Math.max(0, frame?.left ?? 0) + gap, Math.min(window.innerWidth, frame?.right ?? window.innerWidth) - gap, Math.max(0, frame?.top ?? 0)]
                if (!rect || !box) return
                const next: [number, boolean, number] = [Math.max(0, Math.min(box.left + rect.width - right, box.left - left)), box.top - rect.height - gap < top, Math.max(0, right - left)]
                setAt((prev) => (prev.every((value, order) => value === next[order]) ? prev : next))
        }
        useLayoutEffect(measure)
        useEffect(() => {
                const seen = new MutationObserver(measure)
                seen.observe(ref.current!.parentElement!, { attributes: true, attributeFilter: ['style', 'class'] })
                window.addEventListener('resize', measure)
                return () => (seen.disconnect(), window.removeEventListener('resize', measure))
        }, [])
        return (
                <div ref={ref} data-part="slide-float" data-below={isBelow} data-keep-select="" style={{ position: 'absolute', left: 0, [isBelow ? 'top' : 'bottom']: '100%', [isBelow ? 'marginTop' : 'marginBottom']: gap, zIndex: 20, width: 'max-content', maxWidth: room || undefined, pointerEvents: 'auto', transform: `translateX(${-shift}px)`, ...style }} onClick={_stop} onPointerDown={_stop} {...rest}>
                        {children}
                </div>
        )
}

const _Side = ({ edge = 'right', gap = 4, children, style, ...rest }: Props) => {
        const { isShown, isRotated } = useScope()
        const id = useId()
        const [at, setAt] = useState<number[] | null>(null)
        const marks = { 'data-part': 'slide-side', 'data-side': id, 'data-keep-select': '', onClick: _stop }
        useEffect(() => {
                const tick = { id: 0 }
                const measure = () => {
                        const next = sideOf(id, edge, gap)
                        setAt((prev) => (prev?.[0] === next?.[0] && prev?.[1] === next?.[1] ? prev : next))
                        tick.id = requestAnimationFrame(measure)
                }
                if (isShown && !isRotated) measure()
                return () => cancelAnimationFrame(tick.id)
        }, [isShown, isRotated, edge, gap])
        if (!isShown) return null
        if (isRotated) return <div {...marks} style={{ position: 'absolute', top: '50%', [edge]: gap, transform: 'translateY(-50%)', zIndex: 20, ...style }} {...rest}>{children}</div>
        return (
                <>
                        <span data-part="slide-side-anchor" data-side-anchor={id} style={{ display: 'none' }} />
                        {createPortal(<div {...marks} style={{ position: 'fixed', left: at?.[0] ?? 0, top: at?.[1] ?? 0, zIndex: 20, visibility: at ? 'visible' : 'hidden', ...style }} {...rest}>{children}</div>, document.body)}
                </>
        )
}

const _Frame = ({ cols = TRACKS, margin = 0, sheet, children, ...rest }: Props) => {
        const [ref, room] = _useWidth(margin)
        const zoom = room > 0 && room < floorOf(cols) ? room / floorOf(cols) : 1
        return (
                <div ref={ref} data-part="slide-frame" {...rest}>
                        <div data-part="slide-sheet" className={sheet} style={{ width: room > 0 ? widthOf(cols, room) : undefined, zoom, marginLeft: 'auto', marginRight: 'auto' }}>
                                {children}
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

export const Slide = Object.assign(_Page, { Sections: _Sections, Section: _Section, Grid: _Grid, Group: _Group, Item: _Item, Grip: _mark('slide-grip', { 'data-grip': '' }), Rail: _mark('slide-rail', { 'data-sgrip': '' }), Handle: _Handle, Body: _Body, Float: _Float, Side: _Side, Frame: _Frame, Fit: _Fit, Zoom: _Zoom })
