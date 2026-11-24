import { createContext, createElement as h, useContext, useMemo, useSyncExternalStore } from 'react'
import { decode, dragEvent, dropEvent, ins } from '@ai-ax/share'
import type { Code } from '@ai-ax/share'

export const OPS = ['state', 'call', 'emit']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))

export const state = (next: Record<string, any>, isLocal = false): Code => ins(OP.state, next, 0, 0, 0, Number(isLocal))

export const call = (name: string, input: any = {}): Code => ins(OP.call, [name, input])

export const emit = (type: string, detail: any = null): Code => ins(OP.emit, { type, detail })

export interface Source {
        snap(): Record<string, any>
        subscribe(fan: () => void): () => void
        get(key: string): any
        set(key: string, value: any): void
        call(name: string, input?: any): Promise<any>
}

const _handlers = new Map<string, (event: any) => any>()

const _local: Record<string, any> = {}

const _fans = new Set<() => void>()

let _source: Source | null = null

let _snap: Record<string, any> = {}

let _t = (text: string) => text

const _render = () => {
        _snap = { ..._source?.snap(), ..._local }
        _fans.forEach((fan) => fan())
}

export const connect = (source: Source, t: (text: string) => string = _t) => {
        _source = source
        _t = t
        source.subscribe(_render)
        _render()
}

export const snap = () => _snap

export const subscribe = (fan: () => void) => (_fans.add(fan), () => void _fans.delete(fan))

export const patch = (next: Record<string, any>, isLocal = false) => {
        if (isLocal) Object.assign(_local, next)
        if (!isLocal) Object.entries(next).forEach(([key, value]) => _source?.set(key, value))
        _render()
}

export const on = (area: string, handler: (event: any) => any) => void _handlers.set(area, handler)

export const fire = (area: string, event: any) => _handlers.get(area)?.(event)

export const run = (bytes: Uint8Array): any[] => {
        const codes = decode(bytes)
        codes.filter(([op]) => op === OP.state).forEach(([, , , , p4, p5]) => patch(p4, p5 === 1))
        codes.filter(([op]) => op === OP.call).forEach(([, , , , [name, input]]) => void _source?.call(name, input))
        return codes.filter(([op]) => op === OP.emit).map(([, , , , p4]) => p4)
}

export const useSnap = () => useSyncExternalStore(subscribe, snap)

export const useValue = (key: string) => useSnap()[key]

export const cx = (...parts: any[]) => parts.filter((part) => typeof part === 'string' && part).join(' ')

export const part = (name: string, tag = 'div') => (props: Record<string, any>) => h(tag, { 'data-part': name, ...props })

export const Scope = createContext<Record<string, any>>({})

export const useScope = () => useContext(Scope)

const _Text = ({ children, ...rest }: Record<string, any>) => h('span', { 'data-part': 'text', ...rest }, typeof children === 'function' ? children(_t) : children)

const _Icon = ({ children, ...rest }: Record<string, any>) => {
        const isSvg = typeof children === 'string' && children.trimStart().startsWith('<')
        return h('span', { 'data-part': 'icon', ...rest, ...(isSvg ? { dangerouslySetInnerHTML: { __html: children } } : { children }) })
}

const _Input = ({ children, name, onEnter, ...rest }: Record<string, any>) => {
        const value = useValue(name) ?? ''
        const placeholder = typeof children === 'function' ? children(_t) : children
        const onKeyDown = (e: any) => e.key === 'Enter' && !e.nativeEvent.isComposing && onEnter?.(e.currentTarget.value)
        return h('input', { 'data-part': 'input', value, placeholder, onKeyDown, onChange: (e: any) => patch({ [name]: e.target.value }, true), ...rest })
}

const _Popup = ({ id, children, ...rest }: Record<string, any>) => {
        const isOpen = useValue('menu') === id
        const [trigger, ...body] = Array.isArray(children) ? children : [children]
        const flip = (e: any) => (e.stopPropagation(), patch({ menu: isOpen ? '' : id }, true))
        return h('span', { 'data-part': 'popup', 'data-open': isOpen, onClick: flip, ...rest }, trigger, isOpen ? body : null)
}

const _Drag = ({ id, droppable, onDrop, children, ...rest }: Record<string, any>) => {
        const drag = useMemo(() => dragEvent(() => drag.isDragEnd && patch({ dragging: '' }, true), () => (patch({ dragging: id }, true), true)), [id])
        const drop = useMemo(() => dropEvent(() => drop.isDropEnd && drop.event?.type === 'drop' && onDrop?.(drop.event, id)), [id, onDrop])
        const over = () => snap().dragging && snap().dragging !== id && onDrop?.(null, id, snap().dragging)
        const ref = (el: any) => (drag.ref(el), droppable && drop.ref(el))
        return h('div', { 'data-part': 'drag', 'data-drop': droppable ? id : undefined, ref, onPointerUp: droppable ? over : undefined, ...rest }, children)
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
