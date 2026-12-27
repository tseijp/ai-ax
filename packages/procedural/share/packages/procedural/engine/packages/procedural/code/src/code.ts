import { createReader, createWriter } from '@ai-ax/share-engine-code-record'
import type { Code } from './types.ts'

const _MARK = [0x41, 0x58, 0x42, 0x43]

const _write = createWriter()

const _fill = (value: any, vars: Record<string, any>): any => {
        if (Array.isArray(value)) return value.map((item) => _fill(item, vars))
        if (!value || typeof value !== 'object' || value instanceof Uint8Array) return value
        if (Object.keys(value).length === 1 && typeof value.$ === 'string') return vars[value.$] ?? null
        return Object.fromEntries(Object.keys(value).map((key) => [key, _fill(value[key], vars)]))
}

export const read = createReader()

export const SLOT: any = new Proxy({}, { get: (_, name) => ({ $: String(name) }) })

export const ins = (op: number, p4: any = null, p1 = 0, p2 = 0, p3 = 0, p5 = 0): Code => [op, p1, p2, p3, p4, p5]

export const encode = (codes: Code[]): Uint8Array => {
        const bytes = _write(codes)
        const out = new Uint8Array(_MARK.length + bytes.length)
        out.set(_MARK)
        out.set(bytes, _MARK.length)
        return out
}

export const decode = (bytes: Uint8Array): Code[] => {
        if (_MARK.some((byte, at) => bytes[at] !== byte)) throw new Error('bytecode corrupt')
        return read(bytes.subarray(_MARK.length))
}

export const bind = (bytes: Uint8Array, vars: Record<string, any>): Uint8Array => encode(decode(bytes).map(([op, p1, p2, p3, p4, p5]): Code => [op, p1, p2, p3, _fill(p4, vars), p5]))

export const explain = (bytes: Uint8Array, names: string[]): any[][] => decode(bytes).map(([op, ...operands], addr) => [addr, names[op] ?? String(op), ...operands])
