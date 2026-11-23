export const isText = (value: any) => typeof value === 'string' && value.length > 0

export const isPath = (value: any) => typeof value === 'string' && !value.includes('..') && !value.startsWith('/')

export const isScript = (value: any) => isText(value) && isPath(value) && /\.m?js$/.test(value)

export const isTurns = (value: any) => Array.isArray(value) && value.every((turn) => turn && (turn.role === 'user' || turn.role === 'assistant'))

export const isNames = (value: any) => Array.isArray(value) && value.every((name) => typeof name === 'string' && /^[\w-]{1,64}$/.test(name))

export const isUrl = (value: any) => typeof value === 'string' && value.startsWith('https://')
