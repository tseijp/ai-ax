import { createEngine, read } from '@ai-ax/share'
import { cut, fire, on, patch, put, send, snap } from './host.ts'

type Event = Record<string, any>

const _KIND = { compile: 0, reads: 1, seen: 2 }

const _CODES: Record<string, (...args: any[]) => void> = { state: patch, put, cut, call: send }

const _found = (facts: Event, key: string, event: Event): [key: string, value: any][] => {
        const [area, name] = key.split('.')
        if (name) return [[area, { [name]: facts[area]?.[name] }]]
        if (key.endsWith('*')) return Object.entries(facts).filter(([name]) => name.startsWith(key.slice(0, -1)))
        return [key.replace('{id}', event.id)].map((name) => [name, facts[name]])
}

const _picked = (keys: string[], facts: Event, event: Event) => {
        const out: Event = {}
        const isPart = keys.some((key) => key.includes('.'))
        keys.flatMap((key) => _found(facts, key, event)).forEach(([key, value]) => (out[key] = isPart ? { ...out[key], ...value } : value))
        return out
}

export const createCompiler = (wasm: WebAssembly.Module) => {
        const _engine = createEngine(wasm)
        const [_reads, fresh] = _engine.ask(_KIND.reads, [])
        return {
                fresh,
                types: Object.keys(_reads),
                compile: (event: Event, facts: Event): Uint8Array => _engine.made(_KIND.compile, [event, _picked(Object.hasOwn(_reads, event.type) ? _reads[event.type] : [], facts, event)]),
                explain: (bytes: Uint8Array): any[][] => read(bytes).map((row: any[], at: number) => [at, ...row]),
                seen: (name: string, facts: any, args: any = null) => _engine.ask(_KIND.seen, [name, facts, args]),
        }
}

type _Compiler = ReturnType<typeof createCompiler>

export const createArea = (area: string, { fresh, types, compile, explain }: _Compiler, devices: Record<string, (detail: any) => any>, clock: () => Event = () => ({})) => {
        const execute = (bytes: Uint8Array) => {
                const _rows: any[][] = read(bytes)
                const _told = _rows.filter(([op]) => op === 'emit')
                _rows.forEach(([op, ...args]) => _CODES[op]?.(...args))
                return _told.reduce((_: any, [, type, detail]) => devices[type]?.(detail), undefined) ?? _rows.length > 0
        }
        if (fresh) put(area, fresh)
        on(area, (event: Event) => execute(compile({ ...clock(), ...event }, snap())))
        return { types, compile, execute, explain, dispatch: (event: Event) => fire(area, event) }
}
