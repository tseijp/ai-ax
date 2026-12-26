import { useEffect, useMemo, useRef, useState } from 'react'
import { TRACKS, itemsOf, kidsOf, sectionsOf } from '@ai-ax/share'
import { Scope, fire, stop, useScope, useSnap } from '@ai-ax/client-share'
import { AREA, begin, placesOf, reveal } from '@ai-ax/client-ui-slide-executor-board-gesture'
import type { ReactNode } from 'react'

type Props = Record<string, any>

type Each = { children: (entry: any) => ReactNode }

const _gapOf = (cols: number) => (cols <= 4 ? [16, 16] : cols < TRACKS ? [32, 16] : [24, 48])

const _useTurn = (page: string, row: number) => {
        const held = useRef({ page, row, turn: 0 })
        const { page: was, row: from, turn } = held.current
        const isLeft = was !== page || (from > 0 && from !== row)
        held.current = { page, row, turn: turn + Number(isLeft) }
        return held.current.turn
}

export const Page = ({ page, row = 0, cols = TRACKS, live = false, children, ...rest }: Props) => {
        const { isRotated = false } = useScope()
        const turn = _useTurn(page, row)
        return (
                <Scope.Provider key={turn} value={{ page, cols, isLive: live, isRotated }}>
                        <div data-part="slide-page" data-page={page} data-live={live} data-cols={cols} {...rest}>
                                {children}
                        </div>
                </Scope.Provider>
        )
}

export const Sections = ({ children }: Each) => {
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

export const Section = ({ children, ...rest }: Props) => {
        const scope = useScope()
        const { section, page, isLive } = scope
        const snap = useSnap()
        const [isOver, setOver] = useState(false)
        const isActive = isLive && snap.page === page && snap.active === section.id
        const click = (e: any) => (stop(e), void fire(AREA, { type: 'active', id: section.id, page }))
        return (
                <section data-part="slide-section" data-sec={section.id} data-style={section.style} data-active={isActive} data-bare={isActive && !snap.selected} onClick={isLive ? click : undefined} onMouseEnter={() => setOver(true)} onMouseLeave={() => setOver(false)} {...rest}>
                        <Scope.Provider value={{ ...scope, isShown: isOver || isActive }}>{children}</Scope.Provider>
                </section>
        )
}

export const Grid = ({ children, style, ...rest }: Props & Each) => {
        const scope = useScope()
        const items = itemsOf(useSnap(), scope.page, scope.section.id)
        const given = items.map(({ start = null, span = null, width = null }) => ({ start, span, width }))
        const places = useMemo(() => placesOf(given, scope.cols), [JSON.stringify(given), scope.cols])
        const isShrunk = scope.cols < TRACKS
        const [gap, pad] = _gapOf(scope.cols)
        return (
                <div data-part="slide-grid" data-container={scope.section.id} data-tracks={isShrunk ? scope.cols : undefined} style={{ display: 'grid', alignItems: 'start', gridTemplateColumns: `repeat(${isShrunk ? scope.cols * 2 : scope.cols}, minmax(0, 1fr))`, columnGap: gap, paddingLeft: pad, paddingRight: pad, ...style }} {...rest}>
                        {items.map((item, at) => (
                                <Scope.Provider key={item.id} value={{ ...scope, item, itemKey: `${scope.section.id}:${item.id}`, place: places[at], gspan: places[at][2], parentKey: '' }}>
                                        {children(item)}
                                </Scope.Provider>
                        ))}
                </div>
        )
}

export const Group = ({ children, ...rest }: Props & Each) => {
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

export const Item = ({ children, style, ...rest }: Props) => {
        const { item, itemKey, place, parentKey, gspan = TRACKS, cols, page, isLive, isFirst } = useScope()
        const snap = useSnap()
        const root = useRef<HTMLDivElement>(null)
        const picked: string = isLive && snap.page === page ? (snap.selected ?? '') : ''
        const ghost = snap[AREA]?.ghost
        const width = parentKey ? (item.span ? `${(Math.min(item.span, gspan) / gspan) * 100}%` : '100%') : undefined
        const span: number = parentKey && item.span ? Math.min(item.span, gspan) : gspan
        const state = { item, key: itemKey, span, isSelected: picked === itemKey, isHeld: !!parentKey && picked === parentKey && !!isFirst, isLocked: cols < TRACKS, height: ghost?.id === itemKey ? ghost.height : item.height }
        const pick = (e: any) => (stop(e), void fire(AREA, { type: 'select', id: itemKey, page }))
        const enter = (e: any) => {
                const isCome = !!e.relatedTarget && !root.current!.contains(e.relatedTarget)
                stop(e)
                if (isCome && !state.isSelected) pick(e)
        }
        useEffect(() => {
                const isBlank = item.kind === 'text' && !item.text && document.activeElement === document.body
                if (state.isSelected) reveal(root.current!)
                if (state.isSelected && isBlank) begin(root.current)
        }, [state.isSelected])
        return (
                <div ref={root} data-part="slide-item" data-eid={item.id} data-key={itemKey} data-kind={item.kind} data-selected={state.isSelected} data-locked={state.isLocked ? '' : undefined} {...(state.isSelected ? { 'data-keep-select': '' } : {})} style={{ position: 'relative', minWidth: 0, width, gridColumn: place ? `${place[0] + 1} / span ${place[1]}` : undefined, ...style }} onClick={isLive ? pick : undefined} onFocus={isLive ? enter : undefined} {...rest}>
                        {typeof children === 'function' ? children(state) : children}
                </div>
        )
}
