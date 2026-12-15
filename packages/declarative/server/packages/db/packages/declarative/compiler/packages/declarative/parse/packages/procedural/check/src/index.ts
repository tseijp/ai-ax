const _RESERVED = ['rowid', 'oid']

export type Field = [test: (value: any) => boolean, fallback?: any]

export const isCount = (value: any) => Number.isInteger(value) && value >= 0 && value <= 0x7fffffff

export const isSpan = (value: any) => isCount(value) && value > 0 && value <= 200

export const isText = (value: any) => value === null || typeof value === 'string'

export const isFlag = (value: any) => typeof value === 'boolean'

export const isQuery = (value: any) => typeof value === 'string' && value.length > 0 && value.length <= 4096

export const isSql = (value: any) => typeof value === 'string' && value.length > 0 && value.length <= 65536

export const isWord = (value: any) => typeof value === 'string' && /^[\w-]{1,32}$/.test(value)

export const isName = (value: any) => {
        const isString = typeof value === 'string' && value.length > 0 && value.length <= 64
        if (!isString) return false
        const lower = value.toLowerCase()
        const isSystem = lower.startsWith('_') || lower.startsWith('sqlite_') || _RESERVED.includes(lower)
        return !isSystem && !/\p{Cc}/u.test(value)
}

export const isOrder = (value: any) => value === '_id' || isName(value)

export const isBefore = (value: any) => value === '' || isName(value)

export const isList = (value: any) => Array.isArray(value) && value.every(isName)

export const isPicks = (value: any) => value === null || isList(value)

export const isNames = (value: any) => isList(value) && value.length > 0 && new Set(value.map((name: string) => name.toLowerCase())).size === value.length

// @MEMO equal の列は _id (行の番号) も通すこと。client は選択した 1 行だけを table に出すとき equal: ['_id', 行の番号] を送る (外すと行を選んで table 表示にしたとき 0 行になる)
export const isEqual = (value: any) => value === null || (Array.isArray(value) && value.length === 2 && (value[0] === '_id' || isName(value[0])) && isText(value[1]))

export const isMarks = (value: any) => Array.isArray(value) && value.every((mark) => Array.isArray(mark) && mark.length === 4 && isCount(mark[0]) && isCount(mark[1]) && isWord(mark[2]) && typeof mark[3] === 'string')

export const isRows = (value: any) => Array.isArray(value) && value.every((row) => Array.isArray(row) && row.every(isText))

export const isValues = (value: any) => Array.isArray(value)

export const isRecord = (value: any) => !!value && typeof value === 'object' && !Array.isArray(value)

export const isSteps = (value: any) => Array.isArray(value) && value.length > 0 && value.every((step) => Array.isArray(step) && isSql(step[0]) && isValues(step[1] ?? []) && isRecord(step[2] ?? {}))
