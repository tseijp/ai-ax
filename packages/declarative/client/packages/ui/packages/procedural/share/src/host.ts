import { useSyncExternalStore } from 'react'
import { decode, ins } from '@ai-ax/share'
import type { Code } from '@ai-ax/share'

export const OPS = ['state', 'call', 'emit']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))

export const state = (next: Record<string, any>, isLocal = false): Code => ins(OP.state, next, 0, 0, 0, Number(isLocal))

export const call = (name: string, input: any = {}, reply: [area: string, type: string] | null = null): Code => ins(OP.call, [name, input, reply])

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

export const translate = (text: string) => _t(text)

export const snap = () => _snap

export const subscribe = (fan: () => void) => (_fans.add(fan), () => void _fans.delete(fan))

export const patch = (next: Record<string, any>, isLocal = false) => {
        if (isLocal) Object.assign(_local, next)
        if (!isLocal) Object.entries(next).forEach(([key, value]) => _source?.set(key, value))
        _render()
}

export const on = (area: string, handler: (event: any) => any) => void _handlers.set(area, handler)

export const fire = (area: string, event: any) => _handlers.get(area)?.(event)

const _reply = (done: Promise<any> | undefined, reply: [string, string] | null) => {
        if (!reply) return
        void Promise.resolve(done).then(
                (result) => fire(reply[0], { type: reply[1], result: result ?? null }),
                (error) => fire(reply[0], { type: reply[1], result: null, error: String(error?.message ?? error) }),
        )
}

export const run = (bytes: Uint8Array): any[] => {
        const codes = decode(bytes)
        codes.filter(([op]) => op === OP.state).forEach(([, , , , p4, p5]) => patch(p4, p5 === 1))
        codes.filter(([op]) => op === OP.call).forEach(([, , , , [name, input, reply]]) => _reply(_source?.call(name, input), reply))
        return codes.filter(([op]) => op === OP.emit).map(([, , , , p4]) => p4)
}

export const useSnap = () => useSyncExternalStore(subscribe, snap)

export const useValue = (key: string) => useSnap()[key]
