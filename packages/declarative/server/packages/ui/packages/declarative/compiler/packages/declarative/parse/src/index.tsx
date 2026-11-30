import type { Op } from '@ai-ax/server-ui-share'

type Test = (value: any) => boolean

const _isName: Test = (value) => typeof value === 'string' && value !== '' && !value.includes('/')

const _isKey: Test = (value) => typeof value === 'string' && /^[^:/]+(:[^:/]+){0,2}$/.test(value)

const _isText: Test = (value) => typeof value === 'string'

const _isRecord: Test = (value) => !!value && typeof value === 'object' && !Array.isArray(value)

const _isList: Test = (value) => Array.isArray(value)

const _isSide: Test = (value) => value === 'top' || value === 'bottom'

const _isCount: Test = (value) => Number.isFinite(value)

const _SHAPES: Record<string, Record<string, [test: Test, fallback?: any]>> = {
        'page.add': { page: [_isName], parent: [_isText, ''], patch: [_isRecord, {}] },
        'page.del': { page: [_isName] },
        'page.name': { page: [_isName], name: [_isName] },
        'page.copy': { page: [_isName], name: [_isName] },
        'page.move': { page: [_isName], parent: [_isText, ''], before: [_isText, ''] },
        'page.patch': { page: [_isName], patch: [_isRecord] },
        'section.add': { page: [_isName], after: [_isText, ''], section: [_isRecord, {}], items: [_isList, []] },
        'section.copy': { page: [_isName], id: [_isKey] },
        'section.del': { page: [_isName], id: [_isKey] },
        'section.move': { page: [_isName], id: [_isKey], before: [_isText, ''] },
        'section.patch': { page: [_isName], id: [_isKey], patch: [_isRecord] },
        'item.add': { page: [_isName], item: [_isRecord], into: [_isText, ''], to: [_isText, ''], after: [_isText, ''] },
        'item.copy': { page: [_isName], id: [_isKey] },
        'item.del': { page: [_isName], id: [_isKey] },
        'item.patch': { page: [_isName], id: [_isKey], patch: [_isRecord] },
        'item.move': { page: [_isName], id: [_isKey], container: [_isText, ''], before: [_isText, ''] },
        'item.wrap': { page: [_isName], id: [_isKey], target: [_isKey], side: [_isSide] },
        'item.eject': { page: [_isName], id: [_isKey], before: [_isText, ''] },
        'item.place': { page: [_isName], id: [_isKey], container: [_isText, ''], before: [_isText, ''], start: [_isCount, -1], span: [_isCount, 0], height: [_isCount, 0], others: [_isList, []], items: [_isList, []] },
        undo: {},
        redo: {},
}

const _RECORDS = ['item', 'section', 'patch']

const _tidy = (record: Record<string, any>, isPatch: boolean) => Object.fromEntries(Object.entries(record).filter(([, value]) => value !== undefined && (isPatch || value !== null)))

export const parse = (op: Op): Op => {
        if (!Object.hasOwn(_SHAPES, op.type)) throw new Error(`unknown op: ${op.type}`)
        const shape = _SHAPES[op.type]
        const vars: Op = Object.fromEntries([['type', op.type], ...Object.keys(shape).map((key) => [key, op[key] ?? shape[key][1] ?? null])])
        const bad = Object.keys(shape).find((key) => !shape[key][0](vars[key]))
        if (bad) throw new Error(`invalid ${op.type}.${bad}`)
        return _RECORDS.reduce((found, key) => (found[key] && !Array.isArray(found[key]) ? { ...found, [key]: _tidy(found[key], key === 'patch') } : found), vars)
}

export const types = Object.keys(_SHAPES)
