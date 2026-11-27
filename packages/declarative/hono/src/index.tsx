import { createMiddleware } from 'hono/factory'
import { MCP_PATH, configure, explain } from '@ai-ax/share'
import { compile, prepared } from '@ai-ax/hono-compiler'
import { createExecutor } from '@ai-ax/hono-executor'
import { OPS } from '@ai-ax/hono-share'
import type { Config, Facts } from '@ai-ax/hono-share'

const _SUBS = new WeakMap<object, (c: any) => Promise<string>>()

export const hono = (ai: any, extra: Config = {}) => {
        const config: Config = configure(ai, { name: ai.layer().config.name, ...extra }).settings
        const executor = createExecutor(config, ai.tools)
        const facts = (c: any): Facts => ({ method: c.req.method, path: c.req.path, isUpgrade: !!c.req.header('Upgrade'), endpoint: config.endpoint ?? MCP_PATH, hooks: (config.hooks ?? []).map((hook) => [hook.path, !!hook.isOpen]) })
        _SUBS.set(config, executor.sub)
        return createMiddleware(async (c, next) => {
                const out = await executor.run(compile(facts(c)), c, next)
                if (out) return out as Response
        })
}

export const userSub = (c: any, ai: any): Promise<string> => _SUBS.get(ai.settings)?.(c) ?? Promise.resolve('')

export { configure } from '@ai-ax/share'

export const plan = (facts: Facts) => explain(compile(facts), OPS)

export const listing = (): Record<string, any[][]> => Object.fromEntries(Object.keys(prepared).map((type) => [type, explain(prepared[type], OPS)]))

export type { Config, Facts, Hook, Tools } from '@ai-ax/hono-share'
