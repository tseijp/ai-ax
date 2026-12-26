type Field = [size: number, value: number]

const _TABLE = Uint32Array.from({ length: 256 }, (_, at) => Array.from({ length: 8 }).reduce((sum: number) => (sum & 1 ? 0xedb88320 ^ (sum >>> 1) : sum >>> 1), at) >>> 0)

const _UTF8 = 0x0800

const _VERSION = 20

const _packed = (fields: Field[]) => {
        const out = new Uint8Array(fields.reduce((sum, [size]) => sum + size, 0))
        let at = 0
        for (const [size, value] of fields) for (let left = 0; left < size; left++) out[at++] = Math.floor(value / 256 ** left) & 255
        return out
}

const _summed = (bytes: Uint8Array) => {
        let sum = -1
        for (const byte of bytes) sum = _TABLE[(sum ^ byte) & 255] ^ (sum >>> 8)
        return ~sum >>> 0
}

const _stampOf = (now: Date): Field[] => [
        [2, (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)],
        [2, ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()],
]

export const zipped = (files: [path: string, bytes: Uint8Array][], now: Date): Blob => {
        const heads: Uint8Array[] = []
        const parts: Uint8Array[] = []
        let _at = 0
        for (const [path, bytes] of files) {
                const name = new TextEncoder().encode(path)
                const common: Field[] = [[2, _VERSION], [2, _UTF8], [2, 0], ..._stampOf(now), [4, _summed(bytes)], [4, bytes.length], [4, bytes.length], [2, name.length], [2, 0]]
                const local = _packed([[4, 0x04034b50], ...common])
                heads.push(_packed([[4, 0x02014b50], [2, _VERSION], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, _at]]), name)
                parts.push(local, name, bytes)
                _at += local.length + name.length + bytes.length
        }
        const size = heads.reduce((sum, it) => sum + it.length, 0)
        const tail = _packed([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, _at], [2, 0]])
        return new Blob([...parts, ...heads, tail] as BlobPart[], { type: 'application/zip' })
}
