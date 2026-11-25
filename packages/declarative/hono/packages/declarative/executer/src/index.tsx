import { env } from 'hono/adapter'
import { MCP_PATH, decode } from '@ai-ax/share'
import { OPS, SESSION } from '@ai-ax/hono-share'
import { createAuth } from '@ai-ax/hono-executer-auth'
import { createRelay } from '@ai-ax/hono-executer-relay'
import { isDone, toTrace } from '@ai-ax/hono-executer-share'
import type { Config, Tools } from '@ai-ax/hono-share'

interface Reg {
        sub: string
        path: any
        room: string
}

export const createExecuter = (config: Config, tools: () => { name: string; description: string; input: any }[]) => {
        const _auth = createAuth(config)
        const _relay = createRelay(config)
        const _trace: any[][] = []
        const _tools = async (c: any): Promise<Tools> => {
                const sub = await _auth.sub(c)
                const key = await _auth.key(c)
                const own = (path: string) => _auth.owner(c, sub, path)
                const call = async (path: string, name: string, input: any) => {
                        const room = await own(path)
                        return room ? _relay.call(c, room, key, name, input) : { ok: false, error: 'forbidden' }
                }
                const host = (config.host?.(env(c)) || new URL(c.req.url).host).replace(/^https?:\/\//, '').replace(/\/+$/, '')
                return { sub, own, call, url: `https://${host}${config.endpoint ?? MCP_PATH}`, mint: (path) => _auth.mint(c, sub, path) }
        }
        const _CODES: Record<string, (c: any, reg: Reg, next: () => Promise<void>, p1: number, p5: number) => any> = {
                auth: (c) => _auth.init(c),
                guard: (c, _, __, ___, isPage) => _auth.guard(c, !!isPage),
                async grant(c, reg) {
                        Object.assign(reg, await _auth.grant(c))
                        return reg.sub ? undefined : c.text('Unauthorized', 401)
                },
                async own(c, reg, _, source) {
                        if (source === SESSION) Object.assign(reg, { sub: await _auth.sub(c), path: _relay.alias(c) })
                        if (reg.path === null) return c.text('Not Found', 404)
                        reg.room = await _auth.owner(c, reg.sub, reg.path)
                        return reg.room ? undefined : c.text(reg.sub ? 'Forbidden' : 'Unauthorized', reg.sub ? 403 : 401)
                },
                party: (c, reg) => _relay.party(c, reg.room),
                mcp: async (c, reg) => _relay.mcp(c, reg.room, await _auth.key(c), tools()),
                hook: async (c, _, __, at) => config.hooks![at].run(c, await _tools(c)),
                pass: async (_, __, next) => void (await next()),
        }
        return {
                sub: _auth.sub,
                async run(bytes: Uint8Array, c: any, next: () => Promise<void>) {
                        const codes = decode(bytes)
                        const reg: Reg = { sub: '', path: '', room: '' }
                        for (let pc = 0; pc < codes.length; pc++) {
                                const [op, p1, , , , p5] = codes[pc]
                                const out = await _CODES[OPS[op]](c, reg, next, p1, p5)
                                if (config.name === 'debug') _trace.push(toTrace(pc, OPS[op], [p1, p5], isDone(out)))
                                if (isDone(out)) return out
                        }
                        return undefined
                },
                trace: () => _trace.splice(0),
        }
}
