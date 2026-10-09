import type { ActionDef, Side } from '../types'
const isZod = (schema: any) => !!schema && typeof schema.parse === 'function'
const shaped = (schema: any) => (isZod(schema) ? { value: schema } : schema)
const unwrap = (schema: any, input: any) => (isZod(schema) && input && typeof input === 'object' && 'value' in input ? input.value : input)
export const createTools = (actions: Map<string, ActionDef>, overrides: Map<string, (...args: any[]) => any>, aiOf: () => any) => {
        let _prefix: string[] = []
        const chain = (name: string, base: (input: any) => Promise<any>) => (input: any) => {
                const over = overrides.get(name)
                if (!over) return base(input)
                return over(input, base, aiOf())
        }
        const missing = (name: string) => () => Promise.reject(new Error(`not implemented: ${name}`))
        return {
                chain,
                missing,
                describe(text: string, fn?: (a: any) => any) {
                        if (!fn) return aiOf()
                        _prefix = [..._prefix, text]
                        fn(aiOf())
                        _prefix = _prefix.slice(0, -1)
                        return aiOf()
                },
                define: (at: Side) => {
                        return (name: string, ...rest: any[]) => {
                                const desc = rest.find((part) => typeof part === 'string') ?? ''
                                const fn = rest.find((part) => typeof part === 'function')
                                const schema = rest.find((part) => part && typeof part === 'object')
                                const run = async (input: any) => {
                                        const raw = unwrap(schema, input)
                                        const loaded = await fn(raw, aiOf())
                                        if (typeof loaded === 'function') return loaded(raw, aiOf())
                                        if (loaded && loaded.default) return loaded.default(raw, aiOf())
                                        return loaded
                                }
                                const base = fn ? run : missing(name)
                                const description = [..._prefix, desc].filter(Boolean).join(' ')
                                actions.set(name, { name, description, side: at, input: shaped(schema), run: chain(name, base) })
                                return aiOf()
                        }
                },
        }
}
