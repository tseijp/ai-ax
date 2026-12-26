import { env } from 'hono/adapter'
import core from '#hono-executor.wasm'
import { createEngine, createPump, settled } from '@ai-ax/share'
import { createAuth } from '@ai-ax/hono-executor-auth'
import { createRelay } from '@ai-ax/hono-executor-relay'
import type { AuthConfig } from '@ai-ax/hono-executor-auth'
import type { RelayConfig } from '@ai-ax/hono-executor-relay'

export interface Hook {
        path: string
        isOpen?: boolean
        run: (c: any, tools: Tools) => any
}

export interface Tools {
        sub: string
        url: string
        own: (path: string) => Promise<string>
        mint: (path: string) => Promise<string>
        call: (path: string, name: string, input: any) => Promise<any>
}

export interface Config extends AuthConfig, RelayConfig {
        endpoint?: string
        hooks?: Hook[]
        host?: (env: any) => string
        open?: (c: any) => Promise<boolean> | boolean
        login?: (c: any) => string
}

type Next = () => Promise<void>

const _KIND = { start: 0, answer: 1, reject: 2 }

export const createExecutor = (config: Config, tools: () => { name: string; description: string; input: any }[]) => {
        const _engine = createEngine(core)
        const _pump = createPump()
        const _auth = createAuth(config)
        const _relay = createRelay(config)
        let _lane = 0
        const _tools = async (c: any): Promise<Tools> => {
                const _sub = await _auth.sub(c)
                const _key = await _auth.key(c)
                const _own = (path: string) => _auth.owner(c, _sub, path)
                const _host = (config.host?.(env(c)) || new URL(c.req.url).host).replace(/^https?:\/\//, '').replace(/\/+$/, '')
                return {
                        sub: _sub,
                        own: _own,
                        url: `https://${_host}${config.endpoint}`,
                        mint: (path) => _auth.mint(c, _sub, path),
                        async call(path: string, name: string, input: any) {
                                const _room = await _own(path)
                                return _room ? _relay.call(c, _room, _key, name, input) : { ok: false, error: 'forbidden' }
                        },
                }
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
                login: async ([path], [c]) => c.redirect(config.login?.(c) ?? `${path}signin?callbackUrl=${encodeURIComponent(c.req.url)}`),
                reply: async ([text, status], [c]) => c.text(text, status),
        }
        return {
                sub: _auth.sub,
                async run(bytes: Uint8Array, c: any, next: Next) {
                        const _line = _lane++
                        const _held: any[] = []
                        const _told = ({ error, value }: { error?: string; value?: any }) => {
                                if (error !== undefined) return _engine.ask(_KIND.reject, [_line, error])
                                return _engine.ask(_KIND.answer, value === undefined ? [_line] : [_line, value], _held)
                        }
                        return settled(await _pump.until(_DEVICES, _engine.ask(_KIND.start, [_line, bytes]), _told, [c, next]))
                },
                debug: _pump.debug,
                trace: _pump.trace,
        }
}
