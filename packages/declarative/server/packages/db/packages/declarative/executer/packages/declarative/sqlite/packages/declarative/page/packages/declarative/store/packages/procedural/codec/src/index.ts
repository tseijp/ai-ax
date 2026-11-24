import { PAGE } from '@ai-ax/server-db-share'
import type { Sheet } from '@ai-ax/server-db-share'

const _MAGIC = 0x41584442

const _FRAME = 4 + PAGE

const _TAIL = 8

export const IMAGE = 1

export const PATCH = 2

export const HEADER = 32

export interface Head {
        kind: number
        gen: number
        pages: number
        count: number
        sum: number
        size: number
        base: string
        sizes: number[]
}

const _flow = async (bytes: Uint8Array, stream: any) => new Uint8Array(await new Response(new Blob([bytes as any]).stream().pipeThrough(stream)).arrayBuffer())

const _view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

const _sum = (parts: Uint8Array[]) => parts.reduce((hash, part) => part.subarray(-_TAIL).reduce((found, byte) => Math.imul(found ^ byte, 16777619) >>> 0, (hash ^ part.length) >>> 0), 2166136261)

const _build = (kind: number, gen: number, pages: number, count: number, table: Uint8Array, parts: Uint8Array[]) => {
        const sum = _sum(parts)
        const out = new Uint8Array(parts.reduce((size, part) => size + part.length, HEADER + table.length))
        const base = kind === PATCH ? table.length : 0
        const fields = [_MAGIC, kind, gen, pages, count, sum, out.length, base]
        fields.forEach((value, at) => _view(out).setUint32(at * 4, value))
        out.set(table, HEADER)
        parts.reduce((at, part) => (out.set(part, at), at + part.length), HEADER + table.length)
        return { bytes: out, sum }
}

export const pack = (bytes: Uint8Array) => _flow(bytes, new CompressionStream('gzip'))

export const unpack = (bytes: Uint8Array) => _flow(bytes, new DecompressionStream('gzip'))

export const readHead = (bytes: Uint8Array): Head | null => {
        const view = _view(bytes)
        const isOurs = bytes.length >= HEADER && view.getUint32(0) === _MAGIC
        if (!isOurs) return null
        const [kind, gen, pages, count, sum, size, base] = [1, 2, 3, 4, 5, 6, 7].map((at) => view.getUint32(at * 4))
        const isImage = kind === IMAGE && bytes.length >= HEADER + count * 4
        const sizes = isImage ? Array.from({ length: count }, (_, index) => view.getUint32(HEADER + index * 4)) : []
        return { kind, gen, pages, count, sum, size, sizes, base: new TextDecoder().decode(bytes.subarray(HEADER, HEADER + base)) }
}

export const offsetOf = (head: Head, index: number) => head.sizes.slice(0, index).reduce((sum, size) => sum + size, HEADER + head.count * 4)

export const encodeImage = (gen: number, pages: number, parts: Uint8Array[]) => {
        const table = new Uint8Array(parts.length * 4)
        parts.forEach((part, index) => _view(table).setUint32(index * 4, part.length))
        return _build(IMAGE, gen, pages, parts.length, table, parts)
}

export const encodePatch = async (gen: number, pages: number, base: string, sheets: Sheet[]) => {
        const raw = new Uint8Array(sheets.length * _FRAME)
        sheets.forEach(([pgno, bytes], index) => (_view(raw).setUint32(index * _FRAME, pgno), raw.set(bytes, index * _FRAME + 4)))
        return _build(PATCH, gen, pages, sheets.length, new TextEncoder().encode(base), [await pack(raw)])
}

export const decodePatch = async (bytes: Uint8Array, head: Head): Promise<Sheet[] | null> => {
        const from = HEADER + new TextEncoder().encode(head.base).length
        const raw = await unpack(bytes.subarray(from, head.size))
        if (raw.length !== head.count * _FRAME) return null
        return Array.from({ length: head.count }, (_, index): Sheet => [_view(raw).getUint32(index * _FRAME), raw.subarray(index * _FRAME + 4, (index + 1) * _FRAME)])
}
