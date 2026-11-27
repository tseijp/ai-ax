import { isSlot } from '@ai-ax/core-compiler-share'

export const isAny = () => true

export const isKey = (value: any) => isSlot(value) || (typeof value === 'string' && value.length > 0) || (Array.isArray(value) && value.length > 0)

export const isPair = (value: any) => Array.isArray(value) && value.length === 2 && isKey(value[0])

export const isNone = (value: any) => value === null

export const isKeys = (value: any) => isSlot(value) || (Array.isArray(value) && value.every((key) => typeof key === 'string'))

export const isCond = (value: any) => Array.isArray(value) && value.length === 3 && ['=', '!=', '<', '<=', '>', '>='].includes(value[1])
