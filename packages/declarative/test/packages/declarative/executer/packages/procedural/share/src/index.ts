const _SMELLS = /TypeError|RangeError|ReferenceError|SyntaxError|is not a function|is not iterable|Cannot read|Cannot set|undefined|unreachable|out of bounds|Maximum call stack/

const _isPlain = (value: any) => !!value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Uint8Array)

export const canon = (value: any): string => {
        if (value instanceof Uint8Array) return `b${value.length}:${Array.from(value.subarray(0, 64)).join(',')}`
        if (Array.isArray(value)) return `[${value.map(canon).join(',')}]`
        if (!_isPlain(value)) return JSON.stringify(value ?? null)
        return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canon(value[key])}`).join(',')}}`
}

export const hashText = (text: string, seed = 0): string => {
        let high = 0xdeadbeef ^ seed
        let low = 0x41c6ce57 ^ seed
        for (let i = 0; i < text.length; i++) {
                const code = text.charCodeAt(i)
                high = Math.imul(high ^ code, 2654435761)
                low = Math.imul(low ^ code, 1597334677)
        }
        high = Math.imul(high ^ (high >>> 16), 2246822507) ^ Math.imul(low ^ (low >>> 13), 3266489909)
        low = Math.imul(low ^ (low >>> 16), 2246822507) ^ Math.imul(high ^ (high >>> 13), 3266489909)
        return (4294967296 * (2097151 & low) + (high >>> 0)).toString(36)
}

export const hashOf = (value: any): string => hashText(canon(value))

export const hashBytes = (bytes: Uint8Array): string => {
        let high = 0x811c9dc5
        let low = 0x01000193
        for (let i = 0; i < bytes.length; i++) {
                high = Math.imul(high ^ bytes[i], 16777619)
                low = Math.imul(low + bytes[i], 2246822519) ^ (low >>> 13)
        }
        return `${(high >>> 0).toString(36)}${(low >>> 0).toString(36)}${bytes.length.toString(36)}`
}

export const keyOf = (parts: any): string => (Array.isArray(parts) ? parts.map((part) => String(part ?? '')).join('') : String(parts ?? ''))

export const filled = (value: any, read: (key: string) => any): any => {
        if (Array.isArray(value)) return value.map((item) => filled(item, read))
        if (!_isPlain(value)) return value
        if (Object.hasOwn(value, '$m')) return read(keyOf(filled(value.$m, read))) ?? null
        return Object.fromEntries(Object.keys(value).map((key) => [key, filled(value[key], read)]))
}

export const smells = (error: any): boolean => typeof error === 'string' && _SMELLS.test(error)

export const holdsIn = (hay: any, needle: any): boolean => {
        if (typeof hay === 'string') return hay.includes(String(needle))
        if (!Array.isArray(hay)) return false
        return hay.some((item) => canon(item) === canon(needle))
}

export const indexIn = (hay: any, needle: any): number => (Array.isArray(hay) ? hay.findIndex((item) => canon(item) === canon(needle)) : -1)

export const differs = (a: any, b: any, path = '', found: string[] = []): string[] => {
        const isBoth = _isPlain(a) && _isPlain(b)
        if (found.length >= 8 || canon(a) === canon(b)) return found
        if (!isBoth) return (found.push(`${path || '.'}: ${canon(a).slice(0, 80)} / ${canon(b).slice(0, 80)}`), found)
        for (const key of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) differs(a[key], b[key], `${path}/${key}`, found)
        return found
}

export const brief = (value: any, size = 240): string => canon(value).slice(0, size)
