const _isRecord = (value: any) => !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype

const _merge = (base: any, part: any): any => {
        if (part === undefined) return base
        if (Array.isArray(base) && Array.isArray(part)) return [...base, ...part.filter((item) => !base.includes(item))]
        if (!_isRecord(base) || !_isRecord(part)) return part
        const keys = [...new Set([...Object.keys(base), ...Object.keys(part)])]
        return Object.fromEntries(keys.map((key) => [key, _merge(base[key], part[key])]))
}

const _walk = (value: any, keys: string[]): any => {
        const [key, ...rest] = keys
        if (key === undefined) return value
        if (key === '') return _walk(value, rest)
        if (key === '*') return Array.isArray(value) ? value.map((item) => _walk(item, rest)) : []
        return _walk(value?.[key], rest)
}

export const extend = <T>(base: T, ...parts: any[]): T => parts.reduce(_merge, base)

export const pick = (value: any, path: string): any => _walk(value, path.split('.'))
