import type { Code } from '../wire/types.ts'

const _MAGIC = 0x41584243

const _JSON = 0x80

const _encoder = new TextEncoder()

const _decoder = new TextDecoder()

const _join = (parts: Uint8Array[]) => {
        const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0))
        parts.reduce((at, part) => (out.set(part, at), at + part.length), 0)
        return out
}

const _i32 = (...values: number[]) => {
        const out = new Uint8Array(values.length * 4)
        values.forEach((value, at) => new DataView(out.buffer).setInt32(at * 4, value))
        return out
}

const _f64 = (value: number) => {
        const out = new Uint8Array(8)
        new DataView(out.buffer).setFloat64(0, value)
        return out
}

const _varint = (value: number): number[] => (value < 128 ? [value] : [..._varint(Math.floor(value / 128)).map((byte) => byte | 128), value % 128])

const _serial = (type: number, body: Uint8Array = new Uint8Array(0)) => [Uint8Array.from(_varint(type)), body]

const _isScalar = (value: any) => value === null || value === undefined || typeof value === 'number' || typeof value === 'string' || value instanceof Uint8Array

const _record = (value: any): Uint8Array[] => {
        const text = typeof value === 'string' ? _encoder.encode(value) : null
        if (value === null || value === undefined) return _serial(0)
        if (value === 0 || value === 1) return _serial(8 + value)
        if (Number.isInteger(value) && Math.abs(value) < 0x80000000) return _serial(4, _i32(value))
        if (typeof value === 'number') return _serial(7, _f64(value))
        if (text) return _serial(13 + text.length * 2, text)
        return _serial(12 + value.length * 2, value)
}

const _read = (bytes: Uint8Array) => {
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
        let at = 0
        const u8 = () => view.getUint8(at++)
        const i32 = () => ((at += 4), view.getInt32(at - 4))
        const varint = (found = 0): number => {
                const byte = u8()
                return byte < 128 ? found * 128 + byte : varint(found * 128 + (byte & 127))
        }
        const raw = (length: number) => ((at += length), bytes.subarray(at - length, at))
        const record = (): any => {
                const type = varint()
                if (type === 0) return null
                if (type === 4) return i32()
                if (type === 7) return ((at += 8), view.getFloat64(at - 8))
                if (type === 8 || type === 9) return type - 8
                if (type % 2) return _decoder.decode(raw((type - 13) / 2))
                return raw((type - 12) / 2).slice()
        }
        return { u8, i32, record }
}

const _fill = (value: any, vars: Record<string, any>): any => {
        if (Array.isArray(value)) return value.map((item) => _fill(item, vars))
        if (!value || typeof value !== 'object' || value instanceof Uint8Array) return value
        if (Object.keys(value).length === 1 && typeof value.$ === 'string') return vars[value.$] ?? null
        return Object.fromEntries(Object.keys(value).map((key) => [key, _fill(value[key], vars)]))
}

export const SLOT: any = new Proxy({}, { get: (_, name) => ({ $: String(name) }) })

export const ins = (op: number, p4: any = null, p1 = 0, p2 = 0, p3 = 0, p5 = 0): Code => [op, p1, p2, p3, p4, p5]

export const encode = (codes: Code[]): Uint8Array => {
        const out: Uint8Array[] = [_i32(_MAGIC, codes.length)]
        for (const [op, p1, p2, p3, p4, p5] of codes) {
                const isPlain = _isScalar(p4)
                out.push(Uint8Array.of(op, isPlain ? p5 & ~_JSON : p5 | _JSON), _i32(p1, p2, p3), ..._record(isPlain ? p4 : JSON.stringify(p4)))
        }
        return _join(out)
}

export const decode = (bytes: Uint8Array): Code[] => {
        const reader = _read(bytes)
        const one = (): Code => {
                const [op, p5, p1, p2, p3, p4] = [reader.u8(), reader.u8(), reader.i32(), reader.i32(), reader.i32(), reader.record()]
                return [op, p1, p2, p3, p5 & _JSON ? JSON.parse(p4) : p4, p5 & ~_JSON]
        }
        if (reader.i32() !== _MAGIC) throw new Error('bytecode corrupt')
        return Array.from({ length: reader.i32() }, one)
}

export const bind = (bytes: Uint8Array, vars: Record<string, any>): Uint8Array => encode(decode(bytes).map(([op, p1, p2, p3, p4, p5]): Code => [op, p1, p2, p3, _fill(p4, vars), p5]))

export const explain = (bytes: Uint8Array, names: string[]): any[][] => decode(bytes).map(([op, ...operands], addr) => [addr, names[op] ?? String(op), ...operands])

export const concat = _join
