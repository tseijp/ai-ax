import { useSyncExternalStore } from 'react'

export interface Source {
        snap: () => Record<string, any>
        subscribe: (listener: () => void) => any
        call: (name: string, input: any) => any
        set: (key: string, value: any) => void
}

const _same = (text: string) => text

const _fans = new Set<() => void>()

const _areas = new Map<string, (event: any) => any>()

let _source: Source | null = null

let _leave: any = null

let _said = _same

let _local: Record<string, any> = {}

let _snap: Record<string, any> | null = null

const _notify = () => {
        _snap = null
        _fans.forEach((fan) => fan())
}

export const translate = (text: string) => _said(text)

export const snap = () => (_snap ??= { ..._source?.snap(), ..._local })

export const subscribe = (fan: () => void) => {
        _fans.add(fan)
        return () => void _fans.delete(fan)
}

export const connect = (source: Source, said: (text: any) => any = _same) => {
        if (typeof _leave === 'function') _leave()
        _source = source
        _said = said
        _leave = source.subscribe(_notify)
        _notify()
}

export const patch = (next: Record<string, any>, isLocal = false) => {
        if (isLocal) _local = { ..._local, ...next }
        if (!isLocal) Object.entries(next).forEach(([key, value]) => _source?.set(key, value))
        _notify()
}

export const put = (area: string, next: Record<string, any>) => patch({ [area]: { ..._local[area], ...next } }, true)

export const cut = (area: string, key: string, at: number, items: any[]) => put(area, { [key]: [...(_local[area]?.[key] ?? []).slice(0, at), ...items] })

export const on = (area: string, handler: (event: any) => any) => void _areas.set(area, handler)

export const fire = (area: string, event: any) => _areas.get(area)?.(event)

export const send = (name: string, input: any, reply: [area: string, type: string, more?: Record<string, any>] | null) => {
        const told = (result: any, error?: any) => reply && void fire(reply[0], error ? { ...reply[2], type: reply[1], result, error } : { ...reply[2], type: reply[1], result })
        void Promise.resolve(_source?.call(name, input)).then(told, (error) => told(null, String(error?.message ?? error)))
}

export const useSnap = () => useSyncExternalStore(subscribe, snap, snap)

export const useValue = (name: string, of: (value: any) => any = (value) => value) => useSyncExternalStore(subscribe, () => of(snap()[name]), () => of(snap()[name]))
