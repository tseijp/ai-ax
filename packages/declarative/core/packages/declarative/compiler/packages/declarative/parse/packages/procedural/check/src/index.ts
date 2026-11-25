export const isAny = () => true

export const isKey = (value: any) => typeof value === 'string' && value.length > 0

export const isPair = (value: any) => Array.isArray(value) && value.length === 2 && isKey(value[0])

export const isNone = (value: any) => value === null

export const isKeys = (value: any) => Array.isArray(value) && value.every((key) => typeof key === 'string')
