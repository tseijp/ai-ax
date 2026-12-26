import { createContext, createElement as h, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { dragEvent } from '@ai-ax/share'
import { patch, snap, translate, useValue } from '@ai-ax/client-share-view-area'
import { dropEvent } from '@ai-ax/client-share-view-drop'
import { Link } from './link.tsx'
import { Order } from './order.tsx'
import { isSame, place, rectOf, sizeOf } from './place.ts'
import { roam } from './roam.ts'
import type { Placed } from './place.ts'

type Props = Record<string, any>

export const cx = (...parts: any[]) => parts.filter((part) => typeof part === 'string' && part).join(' ')

export const part = (name: string, tag = 'div') => (props: Props) => h(tag, { 'data-part': name, ...props })

export const Scope = createContext<Record<string, any>>({})

export const useScope = () => useContext(Scope)

export const stop = (e: any) => e.stopPropagation()

const _Text = ({ children, ...rest }: Props) => (
        <span data-part="text" {...rest}>
                {typeof children === 'function' ? children(translate) : children}
        </span>
)

const _Icon = ({ children, size, color, style, ...rest }: Props) => {
        const isSvg = typeof children === 'string' && children.trimStart().startsWith('<')
        const html = useMemo(() => ({ __html: children }), [children])
        return <span data-part="icon" style={{ width: size, height: size, color, ...style }} {...rest} {...(isSvg ? { dangerouslySetInnerHTML: html } : { children })} />
}

const _Input = ({ children, name, onEnter, ...rest }: Props) => {
        const value = useValue(name) ?? ''
        const onKeyDown = (e: any) => e.key === 'Enter' && e.keyCode !== 229 && !e.nativeEvent.isComposing && onEnter?.(e.currentTarget.value)
        return <input data-part="input" value={value} placeholder={typeof children === 'function' ? children(translate) : children} onKeyDown={onKeyDown} onChange={(e) => patch({ [name]: e.target.value }, true)} {...rest} />
}

const _Panel = ({ align, className, children }: Props) => {
        const anchor = useRef<HTMLSpanElement>(null)
        const point = useValue('point') ?? null
        const [at, setAt] = useState<Placed | null>(null)
        const measure = (box: HTMLDivElement | null) => {
                const next = box ? place(rectOf(anchor.current?.parentElement), sizeOf(box), [window.innerWidth, window.innerHeight], align, point) : null
                if (next && !isSame(at, next)) setAt(next)
                if (box && document.activeElement === document.body) box.focus({ preventScroll: true })
        }
        return (
                <>
                        <span ref={anchor} data-part="popup-anchor" style={{ position: 'absolute', width: 0, height: 0 }} />
                        <div ref={measure} tabIndex={-1} data-part="popup-panel" className={className} style={{ position: 'fixed', outline: 'none', overflowY: 'auto', left: at?.x ?? 0, top: at?.y ?? 0, maxHeight: at?.h, opacity: at ? 1 : 0 }} onClick={stop}>
                                {children}
                        </div>
                </>
        )
}

const _Popup = ({ id, align = 'right', panel, children, ...rest }: Props) => {
        const isOpen = useValue('menu', (menu) => menu === id)
        const [trigger, ...body] = Array.isArray(children) ? children : [children]
        const flip = (e: any) => (stop(e), patch({ point: null }, true), patch({ menu: isOpen ? '' : id }))
        const step = (e: any) => {
                if (isOpen && e.key === 'Escape' && !e.nativeEvent.isComposing) e.currentTarget.querySelector('[data-part=popup-trigger] button')?.focus()
                if (isOpen) roam(e.currentTarget.querySelector('[data-part=popup-panel]'), e.nativeEvent)
        }
        return (
                <span data-part="popup" data-open={isOpen} onKeyDown={step} {...rest}>
                        <span data-part="popup-trigger" onClick={flip}>
                                {trigger}
                        </span>
                        {isOpen && (
                                <_Panel align={align} className={panel}>
                                        {body}
                                </_Panel>
                        )}
                </span>
        )
}

const _Escape = ({ close, now = false }: { close: () => unknown; now?: boolean }) => {
        const latest = useRef(close)
        latest.current = close
        useEffect(() => {
                const onKey = (e: KeyboardEvent) => {
                        if (e.key !== 'Escape' || e.isComposing || snap().menu) return
                        const field = (e.target as HTMLElement).closest?.<HTMLElement>('input, textarea, select, [contenteditable=true]')
                        field?.blur()
                        if (!field || now) latest.current()
                }
                window.addEventListener('keydown', onKey, true)
                return () => window.removeEventListener('keydown', onKey, true)
        }, [])
        return null
}

const _Drag = ({ id, droppable, onDrop, children, ...rest }: Props) => {
        const drag = useMemo(() => dragEvent(() => drag.isDragEnd && patch({ dragging: '' }, true), () => (patch({ dragging: id }, true), true)), [id])
        const drop = useMemo(() => dropEvent(() => drop.isDropEnd && drop.event?.type === 'drop' && onDrop?.(drop.event, id)), [id, onDrop])
        const over = () => snap().dragging && snap().dragging !== id && onDrop?.(null, id, snap().dragging)
        const ref = (el: any) => (drag.ref(el), droppable && drop.ref(el))
        return (
                <div data-part="drag" data-drop={droppable ? id : undefined} ref={ref} onPointerUp={droppable ? over : undefined} {...rest}>
                        {children}
                </div>
        )
}

export const Util = {
        Text: _Text,
        Icon: _Icon,
        Link,
        Input: _Input,
        Popup: _Popup,
        Escape: _Escape,
        Drag: _Drag,
        Drop: _Drag,
        Order,
        Abs: part('abs'),
        Fixed: part('fixed'),
        Select: part('select', 'select'),
        Null: () => null,
}
