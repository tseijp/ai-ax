const SAMPLES: [string, any][] = [['word', 'w1'], ['count', 1], ['flag', true], ['words', ['w1']], ['table', [['a', 'b']]], ['none', null]]

const innerOf = (schema: any): any => (schema?.def?.innerType ? innerOf(schema.def.innerType) : schema)

const classOf = (schema: any): string => {
        const options = innerOf(schema)?.options
        const head = schema.safeParse(undefined).success ? '?' : ''
        if (Array.isArray(options)) return `${head}one:${JSON.stringify(options)}`
        return `${head}${SAMPLES.find(([, sample]) => schema.safeParse(sample).success)?.[0] ?? 'skip'}`
}

export const formsOf = ({ statements, inputs }: any) => Object.keys(statements).map((name) => ({ name, state: 'done', words: [], fields: Object.fromEntries(Object.keys(inputs[name] ?? {}).map((field) => [field, classOf(inputs[name][field])])) }))

export const kept = async (found: Record<string, any>, job: (device: any) => Promise<any>) => {
        const out: Record<string, any> = {}
        for (const name of Object.keys(found)) out[name] = await job(found[name]).catch(() => null)
        return Object.fromEntries(Object.keys(out).filter((name) => out[name] !== null).map((name) => [name, out[name]]))
}
