import { env } from 'hono/adapter'
import core from '#hono'
import { createEngine, createPump, settled } from '@ai-ax/share'
import { createAuth } from '@ai-ax/hono-executor-auth'
import { createRelay } from '@ai-ax/hono-executor-relay'
import { MCP_PATH } from '@ai-ax/hono-share'
import type { Config, Facts, Tools } from '@ai-ax/hono-share'

type Next = () => Promise<void>

const _KIND = { start: 1, answer: 2, reject: 3, explain: 4, facts: 5 }

const _base = createEngine(core)

const { AUTH_PATH, OPS, listing }: { AUTH_PATH: string; OPS: string[]; listing: Record<string, any[][]> } = _base.ask(_KIND.facts, null)

export { OPS, listing }

export const plan = (facts: Facts): any[][] => _base.ask(_KIND.explain, _base.compile(facts))

export const createExecutor = (config: Config, tools: () => { name: string; description: string; input: any }[]) => {
        const _engine = createEngine(core)
        const _pump = createPump()
        const _auth = createAuth(config)
        const _relay = createRelay(config)
        let _lane = 0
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
        const _DEVICES: Record<string, (args: any[], own: [c: any, next: Next]) => Promise<any>> = {
                init: async (_, [c]) => _auth.init(c),
                open: async (_, [c]) => !!(await config.open?.(c)),
                sub: async (_, [c]) => _auth.sub(c),
                grant: async (_, [c]) => _auth.grant(c),
                own: async ([sub, path], [c]) => _auth.owner(c, sub, path),
                mcp: async ([room], [c]) => _relay.mcp(c, room, await _auth.key(c), tools()),
                party: async ([room], [c]) => _relay.party(c, room),
                hook: async ([at], [c]) => config.hooks![at].run(c, await _tools(c)),
                pass: async (_, [, next]) => next(),
                login: async (_, [c]) => c.redirect(config.login?.(c) ?? `${AUTH_PATH}signin?callbackUrl=${encodeURIComponent(c.req.url)}`),
                reply: async ([text, status], [c]) => c.text(text, status),
        }
        return {
                sub: _auth.sub,
                async run(facts: Facts, c: any, next: Next) {
                        const lane = _lane++
                        const held: any[] = []
                        const told = ({ error, value }: { error?: string; value?: any }) => {
                                if (error !== undefined) return _engine.ask(_KIND.reject, [lane, error])
                                return _engine.ask(_KIND.answer, value === undefined ? [lane] : [lane, value], held)
                        }
                        return settled(await _pump.until(_DEVICES, _engine.ask(_KIND.start, [lane, facts]), told, [c, next]))
                },
                debug: _pump.debug,
                trace: _pump.trace,
        }
}
