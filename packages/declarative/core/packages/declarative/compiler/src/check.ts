import { z } from 'zod'

const _LONG = 60

const _SHAPES = new WeakMap<object, z.ZodObject>()

export const shapeOf = (shape: any): z.ZodObject => {
        const found = _SHAPES.get(shape) ?? z.object(shape).strict()
        _SHAPES.set(shape, found)
        return found
}

const _shown = (value: any) => {
        const text = JSON.stringify(value) ?? 'undefined'
        return text.length > _LONG ? `${text.slice(0, _LONG)}…` : text
}

const _nameOf = (path: any[]) => path.reduce((name, key) => (typeof key === 'number' ? `${name}[${key}]` : name === '' ? String(key) : `${name}.${String(key)}`), '')

const _wantOf = ({ values, expected, errors }: any): string => {
        if (errors) return errors.flat().map(_wantOf).filter(Boolean).join(' or ')
        return values ? (values.length > 1 ? `one of ${values.map((it: any) => (it === '' ? `''` : it)).join(' | ')}` : _shown(values[0])) : expected
}

const _bare = (it: any): any => (it?.def?.innerType ? _bare(it.def.innerType) : it)

const _within = (it: any, key: any): any => {
        const bare = _bare(it)
        if (typeof key === 'number') return bare?.element ?? bare?.def?.items?.[key]
        return bare?.shape?.[key] ?? bare?.def?.valueType
}

const _hintOf = (it: any): string => it?.description ?? (it?.def?.innerType ? _hintOf(it.def.innerType) : '')

const _said = (issue: any, input: any, shape: any): string => {
        const [name, value] = [_nameOf(issue.path), issue.path.reduce((it: any, key: any) => it?.[key], input)]
        const near = issue.errors?.find((list: any[]) => list.every((it) => it.code !== 'invalid_type' || it.path.length > 0))
        const field = issue.path.slice(1).reduce(_within, shape[issue.path[0]])
        const hint = _hintOf(field)
        const [kind, note] = [_wantOf(issue), hint && ` (${hint})`]
        const want = kind && `${kind}${note}`
        if (near) return near.map((it: any) => _said({ ...it, path: [...issue.path, ...it.path] }, input, shape)).join('; ')
        if (issue.issues) return `${name}: ${issue.issues[0].message}, got ${_shown(issue.path.at(-1))}`
        if (issue.keys) return `unknown ${issue.keys.map((key: string) => _nameOf([...issue.path, key])).join(', ')}${name && ` (${name} takes ${Object.keys(_bare(field)?.shape ?? {}).join(', ')})`}`
        if (want && value === undefined) return `missing ${name}: ${want}`
        return want ? `${name} must be ${want}, got ${_shown(value)}` : `${name}: ${issue.message}, got ${_shown(value)}`
}

const _takes = (shape: any) => {
        const names = Object.keys(shape)
        const [more, must] = [true, false].map((isFree) => names.filter((name) => shape[name].safeParse(undefined).success === isFree))
        return [...must, ...more.map((name) => `${name}?`)].join(', ') || 'nothing'
}

// @MEMO null は「指定なし」として扱う。値として null を受け取る項目 (nullable) だけ、そのまま渡す
const _given = (shape: any, input: any): Record<string, any> => {
        const isLeft = (name: string) => input[name] === null && !!shape[name] && !shape[name].safeParse(null).success
        return Object.fromEntries(Object.entries(input ?? {}).filter(([name]) => !isLeft(name)))
}

export const check = (name: string, shape: any, input: any): Record<string, any> => {
        const given = _given(shape, input)
        const made = shapeOf(shape).safeParse(given)
        if (made.success) return made.data
        throw new Error(`${name}: ${made.error.issues.map((issue) => _said(issue, given, shape)).join('; ')} (takes ${_takes(shape)})`)
}
