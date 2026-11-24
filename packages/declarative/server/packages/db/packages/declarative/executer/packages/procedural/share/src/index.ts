export const isEmpty = (value: any) => value === undefined || value === null || (Array.isArray(value) && value.length === 0)

export const isBoot = (name: string) => name === 'pull' || name === 'open' || name === 'unless' || name === 'fail'

export const toTrace = (addr: number, name: string, operands: any[], value: any) => [addr, name, ...operands, Array.isArray(value) ? value.length : value === undefined ? null : 1]
