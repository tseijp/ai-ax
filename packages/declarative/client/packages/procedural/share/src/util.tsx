import { createContext, createElement as h, useContext, useMemo, useRef, useState } from 'react'
import { dragEvent } from '@ai-ax/share'
import { dropEvent } from './drop.tsx'
import { patch, snap, translate, useValue } from './host.ts'
import { isSame, place, rectOf, sizeOf } from './place.ts'
import type { Placed } from './place.ts'

type Props = Record<string, any>

export const cx = (...parts: any[]) => parts.filter((part) => typeof part === 'string' && part).join(' ')

export const part = (name: string, tag = 'div') => (props: Props) => h(tag, { 'data-part': name, ...props })

export const Scope = createContext<Record<string, any>>({})

export const useScope = () => useContext(Scope)

const _stop = (e: any) => e.stopPropagation()

const _Text = ({ children, ...rest }: Props) => (
        <span data-part="text" {...rest}>
                {typeof children === 'function' ? children(translate) : children}
        </span>
)

const _Icon = ({ children, size, color, style, ...rest }: Props) => {
        const isSvg = typeof children === 'string' && children.trimStart().startsWith('<')
        return <span data-part="icon" style={{ width: size, height: size, color, ...style }} {...rest} {...(isSvg ? { dangerouslySetInnerHTML: { __html: children } } : { children })} />
}

const _Input = ({ children, name, onEnter, ...rest }: Props) => {
        const value = useValue(name) ?? ''
        const onKeyDown = (e: any) => e.key === 'Enter' && !e.nativeEvent.isComposing && onEnter?.(e.currentTarget.value)
        return <input data-part="input" value={value} placeholder={typeof children === 'function' ? children(translate) : children} onKeyDown={onKeyDown} onChange={(e) => patch({ [name]: e.target.value }, true)} {...rest} />
}

const _Panel = ({ align, className, children }: Props) => {
        const anchor = useRef<HTMLSpanElement>(null)
        const point = useValue('point') ?? null
        const [at, setAt] = useState<Placed | null>(null)
        const measure = (box: HTMLDivElement | null) => {
                const next = box ? place(rectOf(anchor.current?.parentElement), sizeOf(box), [window.innerWidth, window.innerHeight], align, point) : null
                if (next && !isSame(at, next)) setAt(next)
        }
        return (
                <>
                        <span ref={anchor} data-part="popup-anchor" style={{ position: 'absolute', width: 0, height: 0 }} />
                        <div ref={measure} data-part="popup-panel" className={className} style={{ position: 'fixed', overflowY: 'auto', left: at?.x ?? 0, top: at?.y ?? 0, maxHeight: at?.h, opacity: at ? 1 : 0 }} onClick={_stop}>
                                {children}
                        </div>
                </>
        )
}

const _Popup = ({ id, align = 'right', panel, children, ...rest }: Props) => {
        const isOpen = useValue('menu') === id
        const [trigger, ...body] = Array.isArray(children) ? children : [children]
        const flip = (e: any) => (_stop(e), patch({ point: null }, true), patch({ menu: isOpen ? '' : id }))
        return (
                <span data-part="popup" data-open={isOpen} {...rest}>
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
        Input: _Input,
        Popup: _Popup,
        Drag: _Drag,
        Drop: _Drag,
        Abs: part('abs'),
        Fixed: part('fixed'),
        Select: part('select', 'select'),
        Null: () => null,
}
