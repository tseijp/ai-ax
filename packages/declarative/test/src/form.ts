import type { Form } from '@ai-ax/test-sim'

const _SAMPLES: [string, any][] = [['word', 'w1'], ['count', 1], ['flag', true], ['words', ['w1']], ['table', [['a', 'b']]], ['items', [{ kind: 'text' }]], ['none', null]]

const _MANY = [['w1', ['w1', 'w2']], [1, [1, 2]]]

const _NOBODY = 'none'

const _innerOf = (schema: any): any => (schema?.def?.innerType ? _innerOf(schema.def.innerType) : schema)

const _classOf = (schema: any): string => {
        const options = _innerOf(schema)?.options?.filter((it: any) => typeof it !== 'object')
        const head = schema.safeParse(undefined).success ? '?' : ''
        const isMany = _MANY.some((pair) => pair.every((sample) => schema.safeParse(sample).success))
        if (isMany) return `${head}many`
        if (options?.length) return `${head}one:${JSON.stringify(options)}`
        return `${head}${_SAMPLES.find(([, sample]) => schema.safeParse(sample).success)?.[0] ?? 'skip'}`
}

export const formsOf = (ai: any): Form[] => {
        const { statements, inputs } = ai.layer()
        const fieldsOf = (name: string) => Object.fromEntries(Object.keys(inputs[name] ?? {}).map((field) => [field, _classOf(inputs[name][field])]))
        const isBare = (name: string) => ai.explain(name).some((row: any[]) => [row[5]?.[1]?.id, row[5]?.[1]?.who].includes(_NOBODY))
        return Object.keys(statements).map((name) => ({ name, fields: fieldsOf(name), isBare: isBare(name) }))
}
