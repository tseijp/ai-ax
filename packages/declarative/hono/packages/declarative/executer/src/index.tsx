import { decode } from '@ai-ax/share'
import { OPS } from '@ai-ax/hono-share'
import { createAuth } from '@ai-ax/hono-executer-auth'
import { createRelay } from '@ai-ax/hono-executer-relay'
import { isDone, toTrace } from '@ai-ax/hono-executer-share'
import type { Config } from '@ai-ax/hono-share'

export const createExecuter = (config: Config, tools: () => { name: string; description: string; input: any }[]) => {
        const _auth = createAuth(config)
        const _relay = createRelay(config)
        const _trace: any[][] = []
        const _CODES: Record<string, (c: any, next: () => Promise<void>, p1: number, p5: number) => any> = {
                auth: (c) => _auth.init(c),
                guard: (c, _, __, isPage) => _auth.guard(c, !!isPage),
                party: async (c) => _relay.party(c, await _auth.sub(c)),
                mcp: async (c) => _relay.mcp(c, await _auth.grant(c), tools()),
                hook: async (c, _, at) => {
                        const sub = await _auth.sub(c)
                        return config.hooks![at].run(c, { sub, mint: (path) => _auth.sign(c, sub, path), call: (room, name, input) => _relay.call(c, room, name, input) })
                },
                pass: async (_, next) => void (await next()),
        }
        return {
                sub: _auth.sub,
                async run(bytes: Uint8Array, c: any, next: () => Promise<void>) {
                        const codes = decode(bytes)
                        for (let pc = 0; pc < codes.length; pc++) {
                                const [op, p1, , , , p5] = codes[pc]
                                const out = await _CODES[OPS[op]](c, next, p1, p5)
                                if (config.name === 'debug') _trace.push(toTrace(pc, OPS[op], [p1, p5], isDone(out)))
                                if (isDone(out)) return out
                        }
                        return undefined
                },
                trace: () => _trace.splice(0),
        }
}
