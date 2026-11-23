const _isRecord = (value: any) => !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype

const _merge = (base: any, part: any): any => {
        if (part === undefined) return base
        if (Array.isArray(base) && Array.isArray(part)) return [...base, ...part.filter((item) => !base.includes(item))]
        if (!_isRecord(base) || !_isRecord(part)) return part
        const keys = [...new Set([...Object.keys(base), ...Object.keys(part)])]
        return Object.fromEntries(keys.map((key) => [key, _merge(base[key], part[key])]))
}

export const extend = <T>(base: T, ...parts: any[]): T => parts.reduce(_merge, base)

export const pick = (value: any, path: string): any => path.split('.').reduce((found, key) => (key === '' ? found : found?.[key]), value)
