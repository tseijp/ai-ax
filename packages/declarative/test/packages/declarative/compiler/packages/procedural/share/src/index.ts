import type { Step } from '@ai-ax/test-share'

const _PAIRS: Record<string, [next: string, method: string]> = { send: ['recv', 'feed'], flushing: ['landing', 'flush'] }

const _NODE = ['boot', 'kill', 'send', 'recv', 'flushing', 'landing', 'audit', 'learn', 'ask']

const _hash = (text: string) => {
        let high = 0xdeadbeef
        let low = 0x41c6ce57
        for (let i = 0; i < text.length; i++) {
                const code = text.charCodeAt(i)
                high = Math.imul(high ^ code, 2654435761)
                low = Math.imul(low ^ code, 1597334677)
        }
        high = Math.imul(high ^ (high >>> 16), 2246822507) ^ Math.imul(low ^ (low >>> 13), 3266489909)
        low = Math.imul(low ^ (low >>> 16), 2246822507) ^ Math.imul(high ^ (high >>> 13), 3266489909)
        return 4294967296 * (2097151 & low) + (high >>> 0)
}

const _js = (value: any) => JSON.stringify(value)

const _isPair = (steps: Step[], at: number) => _PAIRS[steps[at][0]]?.[0] === steps[at + 1]?.[0] && steps[at][1] === steps[at + 1]?.[1]

const _lineOf = ([kind, ...args]: Step, method: string) => {
        const rest = args.slice(kind === 'boot' ? 2 : 1)
        if (_NODE.includes(kind)) return `await ${args[0]}.${method}(${rest.map(_js).join(', ')})`
        return `await t.${kind}(${args.map(_js).join(', ')})`
}

export const roll = (seed: number, ...salts: (string | number)[]) => _hash(`${seed}/${salts.join('/')}`) / 9007199254740992

export const intOf = (value: number, from: number, to: number) => from + Math.floor(value * (to - from + 1))

export const pickOf = <T>(value: number, list: T[]): T => list[Math.floor(value * list.length)]

export const print = (steps: Step[], title: string, from: string): string => {
        const boots = steps.filter(([kind]) => kind === 'boot')
        const names = [...new Set(boots.map(([, node]) => node as string))]
        const heads = names.map((name) => `const ${name} = t.node(${_js(name)}, ${_js(boots.find(([, node]) => node === name)![2])})`)
        const lines = steps.flatMap((step, at) => {
                if (at > 0 && _isPair(steps, at - 1)) return []
                return [_lineOf(step, _isPair(steps, at) ? _PAIRS[step[0]][1] : step[0])]
        })
        return [`import { sim } from ${_js(from)}`, '', `const t = sim(${_js({ title })})`, ...heads, '', ...lines, '', 'export default await t.done()', ''].join('\n')
}
