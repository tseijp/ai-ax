const _isRecord = (value: any) => !!value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Uint8Array)

const _isGet = (value: any) => _isRecord(value) && Object.keys(value).length === 1 && typeof value.$get === 'string'

export const keyOf = (parts: any): string => (Array.isArray(parts) ? parts.join('') : String(parts))

export const refsOf = (value: any): string[] => {
        if (_isGet(value)) return [value.$get]
        if (Array.isArray(value)) return value.flatMap(refsOf)
        return _isRecord(value) ? Object.values(value).flatMap(refsOf) : []
}

export const filled = (value: any, found: Record<string, any>): any => {
        if (_isGet(value)) return found[value.$get] ?? null
        if (Array.isArray(value)) return value.map((item) => filled(item, found))
        if (!_isRecord(value)) return value
        return Object.fromEntries(Object.keys(value).map((key) => [key, filled(value[key], found)]))
}
