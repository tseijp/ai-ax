import { createMiddleware } from 'hono/factory'
import { BINDING, configure } from '@ai-ax/share'
import { OPS, compile, listing, plan } from '@ai-ax/hono-compiler'
import { createExecutor } from '@ai-ax/hono-executor'
import type { Facts } from '@ai-ax/hono-compiler'
import type { Config } from '@ai-ax/hono-executor'

const _MCP_PATH = '/api/mcp'

const _SUBS = new WeakMap<object, (c: any) => Promise<string>>()

export const hono = (ai: any, extra: Config = {}) => {
        const config: Config = configure(ai, { name: ai.layer().config.name, ...extra, endpoint: extra.endpoint ?? _MCP_PATH }).settings
        const executor = createExecutor(config, ai.tools)
        const facts = (c: any): Facts => ({
                method: c.req.method,
                path: c.req.path,
                raw: new URL(c.req.url).pathname,
                isUpgrade: !!c.req.header('Upgrade'),
                endpoint: config.endpoint!,
                binding: config.binding ?? BINDING,
                hooks: (config.hooks ?? []).map((hook) => [hook.path, !!hook.isOpen]),
                isOpen: !!config.open,
                isOwned: !!config.own,
        })
        _SUBS.set(config, executor.sub)
        return createMiddleware(async (c, next) => {
                const out = await executor.run(compile(facts(c)), c, next)
                if (out) return out as Response
        })
}

export const userSub = (c: any, ai: any): Promise<string> => _SUBS.get(ai.settings)?.(c) ?? Promise.resolve('')

export { configure } from '@ai-ax/share'

export { OPS, listing, plan }

export type { Facts } from '@ai-ax/hono-compiler'

export type { Config, Hook, Tools } from '@ai-ax/hono-executor'
