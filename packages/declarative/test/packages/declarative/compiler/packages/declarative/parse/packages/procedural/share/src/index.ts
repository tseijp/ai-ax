import { CLASSES } from '@ai-ax/test-share'
import { intOf, pickOf, roll } from '@ai-ax/test-compiler-share'
import type { Facts, Form, Region, World } from '@ai-ax/test-share'

export interface Env {
        seed: number
        at: number
        text: string
        rows: number
}

type Pool = Record<string, any[]>

const _FRESH: Record<string, (at: number) => string> = {
        ascii: (at) => `w${at}`,
        japanese: (at) => `項目${at}`,
        symbol: (at) => `q"c ${at}%`,
        lengthy: (at) => `long ${at} ${'x'.repeat(40)}`,
}

const _SIZES: Record<string, number> = { ascii: 12, japanese: 24, symbol: 24, lengthy: 300 }

const _draw = (env: Env, ...salts: (string | number)[]) => roll(env.seed, env.at, ...salts)

const _token = (env: Env, salt: string | number, size: number) => Array.from({ length: Math.ceil(size / 10) }, (_, at) => Math.floor(_draw(env, salt, at) * 3656158440062976).toString(36).padStart(10, '0')).join('').slice(0, size)

const _fresh = (env: Env, field: string, at: number) => (_FRESH[env.text] ?? _FRESH.ascii)(env.at * 10 + at + (field.length % 7))

const _texts = (pool: Pool, name: string): string[] => (pool[name] ?? []).filter((value) => typeof value === 'string')

const _weighted = (draw: number, options: [weight: number, make: () => any][]) => {
        const total = options.reduce((sum, [weight]) => sum + weight, 0)
        let rest = draw * total
        return (options.find(([weight]) => (rest -= weight) < 0) ?? options[options.length - 1])[1]()
}

const _word = (field: string, env: Env, pool: Pool, words: string[]) => {
        const own = _texts(pool, field)
        const any = _texts(pool, '$')
        const from = (salt: string, list: string[]) => pickOf(_draw(env, field, salt), list)
        return _weighted(_draw(env, field, 'word'), [
                [own.length ? 0.5 : 0, () => from('own', own)],
                [any.length ? (own.length ? 0.1 : 0.4) : 0, () => from('any', any)],
                [words.length ? 0.12 : 0, () => from('dict', words)],
                [any.length ? 0.04 : 0, () => `select * from "${from('sql', any).replace(/"/g, '""')}"`],
                [0.03, () => _token(env, field, 400)],
                [0.02, () => ''],
                [0.02, () => null],
                [0.25, () => _fresh(env, field, 0)],
        ])
}

const _count = (field: string, env: Env, pool: Pool) => {
        const own = (pool[field] ?? []).filter((value) => typeof value === 'number')
        const any = pool['#'] ?? []
        return _weighted(_draw(env, field, 'count'), [
                [own.length ? 0.45 : 0, () => pickOf(_draw(env, field, 'own'), own)],
                [any.length ? 0.2 : 0, () => pickOf(_draw(env, field, 'any'), any)],
                [0.35, () => intOf(_draw(env, field, 'n'), 0, 12)],
        ])
}

const _words = (field: string, env: Env, pool: Pool) => {
        const size = intOf(_draw(env, field, 'size'), 1, 4)
        const own = _texts(pool, field)
        if (_draw(env, field, 'words') < 0.5 && own.length) return [...new Set(Array.from({ length: size }, (_, at) => pickOf(_draw(env, field, at), own)))]
        return Array.from({ length: size }, (_, at) => _fresh(env, field, at))
}

const _table = (field: string, env: Env, width: number) => {
        const rows = intOf(_draw(env, field, 'rows'), 1, Math.max(1, env.rows))
        const size = _SIZES[env.text] ?? 12
        return Array.from({ length: rows }, (_, row) => Array.from({ length: width }, (_, col) => (_draw(env, field, row, col, 'null') < 0.1 ? null : _token(env, `${field}/${row}/${col}`, size))))
}

const _SAMPLES: Record<string, (field: string, env: Env, pool: Pool, words: string[]) => any> = {
        word: _word,
        count: _count,
        words: _words,
        flag: (field, env) => _draw(env, field, 'flag') < 0.5,
        table: (field, env) => _table(field, env, 2),
        none: () => null,
        skip: () => undefined,
}

const _baseOf = (kind: string) => (kind || CLASSES[0]).replace(/^\?/, '')

export const sampleOf = (kind: string, field: string, env: Env, pool: Pool, words: string[]): any => {
        const base = _baseOf(kind)
        if (kind.startsWith('?') && _draw(env, field, 'skip') < 0.3) return undefined
        if (base.startsWith('one:')) return pickOf(_draw(env, field, 'one'), JSON.parse(base.slice(4)))
        return (_SAMPLES[base] ?? _word)(field, env, pool, words)
}

export const inputOf = (form: Form, env: Env, pool: Pool): Record<string, any> => {
        const names = Object.keys(form.fields)
        const kept: Record<string, any> = _draw(env, form.name, 'again') < 0.35 ? (pool[`@${form.name}`]?.[0] ?? {}) : {}
        const plain = names.filter((name) => _baseOf(form.fields[name]) !== 'table').map((name) => [name, Object.hasOwn(kept, name) ? kept[name] : sampleOf(form.fields[name], name, env, pool, form.words)])
        const width = (plain.map(([, value]) => value).find(Array.isArray) as any[] | undefined)?.length ?? 2
        const tables = names.filter((name) => _baseOf(form.fields[name]) === 'table').map((name) => [name, _table(name, env, width)])
        return Object.fromEntries([...plain, ...tables].filter(([, value]) => value !== undefined))
}

const _PLAIN: Record<string, any> = { word: 'w1', count: 1, flag: true, words: ['w1', 'w2'], table: [['a', 'b'], ['c', 'd']], none: null }

const _plainOf = (form: Form) => Object.keys(form.fields).filter((name) => _baseOf(form.fields[name]) !== 'skip').map((name) => [name, _PLAIN[_baseOf(form.fields[name])]])

export const casesOf = (forms: Form[]): { form: string; input: any }[] => forms.filter((form) => !form.state).map((form) => ({ form: form.name, input: Object.fromEntries(_plainOf(form)) }))

const _formOf = (forms: Form[], env: Env, banned: string[], want: string): Form | null => {
        const ready = forms.filter((form) => form.state === 'done' && !banned.includes(form.name))
        const bulky = ready.filter((form) => Object.values(form.fields).some((kind) => _baseOf(kind) === want))
        if (bulky.length && _draw(env, 'bulky') < 0.7) return pickOf(_draw(env, 'form'), bulky)
        return ready.length ? pickOf(_draw(env, 'form'), ready) : null
}

export const formsOf = (world: World, facts: Facts, kind: string): Form[] => facts.memo[`forms/${kind}/${world.kinds[kind]?.vm}`] ?? []

export const kindOf = (region: Region, node: string): string => Object.keys(region.nodes).find((kind) => region.nodes[kind].includes(node)) ?? node.replace(/\d+$/, '')

export const ownerOf = (world: World, region: Region, node: string): string => {
        const to = world.kinds[kindOf(region, node)]?.to
        return to ? (region.nodes[to]?.[0] ?? `${to}1`) : node
}

export const payloadOf = (world: World, region: Region, facts: Facts, kind: string, at: number, want = ''): { form: string; input: any } | null => {
        const found = world.kinds[kind]
        const env = { seed: region.seed, at, text: region.text, rows: world.bulk[region.bulk] }
        const form = _formOf(formsOf(world, facts, kind), env, [found.load?.form, found.flush?.form, ...found.skip], want)
        return form ? { form: form.name, input: inputOf(form, env, facts.pools[found.vm] ?? {}) } : null
}
