import { createMiddleware } from 'hono/factory'
import { BINDING, configure } from '@ai-ax/share'
import { OPS, createExecutor, listing, plan } from '@ai-ax/hono-executor'
import { MCP_PATH } from '@ai-ax/hono-share'
import type { Config, Facts } from '@ai-ax/hono-share'

const _SUBS = new WeakMap<object, (c: any) => Promise<string>>()

export const hono = (ai: any, extra: Config = {}) => {
        const config: Config = configure(ai, { name: ai.layer().config.name, ...extra }).settings
        const executor = createExecutor(config, ai.tools)
        const facts = (c: any): Facts => ({
                method: c.req.method,
                path: c.req.path,
                raw: new URL(c.req.url).pathname,
                isUpgrade: !!c.req.header('Upgrade'),
                endpoint: config.endpoint ?? MCP_PATH,
                binding: config.binding ?? BINDING,
                hooks: (config.hooks ?? []).map((hook) => [hook.path, !!hook.isOpen]),
                isOpen: !!config.open,
                isOwned: !!config.own,
        })
        _SUBS.set(config, executor.sub)
        return createMiddleware(async (c, next) => {
                const out = await executor.run(facts(c), c, next)
                if (out) return out as Response
        })
}

export const userSub = (c: any, ai: any): Promise<string> => _SUBS.get(ai.settings)?.(c) ?? Promise.resolve('')

export { configure } from '@ai-ax/share'

export { OPS, listing, plan }

export type { Config, Facts, Hook, Tools } from '@ai-ax/hono-share'
