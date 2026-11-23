const _isRecord = (value: any) => !!value && typeof value === 'object' && !Array.isArray(value)

export const fill = (value: any, acc: any): any => {
        if (Array.isArray(value)) return value.map((item) => fill(item, acc))
        if (!_isRecord(value)) return value
        if (Object.keys(value).length === 1 && value.$acc === '') return acc
        return Object.fromEntries(Object.keys(value).map((key) => [key, fill(value[key], acc)]))
}
