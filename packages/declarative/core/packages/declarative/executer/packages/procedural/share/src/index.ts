import { pick } from '@ai-ax/share'

const _isRecord = (value: any) => !!value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Uint8Array)

const _isRef = (value: any, name: string) => _isRecord(value) && Object.keys(value).length === 1 && typeof value[name] === 'string'

export const refsOf = (value: any): string[] => {
        if (_isRef(value, '$get')) return [value.$get]
        if (Array.isArray(value)) return value.flatMap(refsOf)
        return _isRecord(value) ? Object.values(value).flatMap(refsOf) : []
}

export const resolve = (value: any, found: Record<string, any>, acc: any): any => {
        if (_isRef(value, '$get')) return found[value.$get] ?? null
        if (_isRef(value, '$acc')) return pick(acc, value.$acc) ?? null
        if (Array.isArray(value)) return value.map((item) => resolve(item, found, acc))
        if (!_isRecord(value)) return value
        return Object.fromEntries(Object.keys(value).map((key) => [key, resolve(value[key], found, acc)]))
}

export const isEmpty = (value: any) => value === undefined || value === null || value === false || value === '' || (Array.isArray(value) && value.length === 0)
