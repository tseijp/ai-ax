import { createMiddleware } from 'hono/factory'
import { MCP_PATH, explain } from '@ai-ax/share'
import { compile } from '@ai-ax/hono-compiler'
import { createExecuter } from '@ai-ax/hono-executer'
import { OPS } from '@ai-ax/hono-share'
import type { Config, Facts } from '@ai-ax/hono-share'

const _SUBS = new WeakMap<object, (c: any) => Promise<string>>()

export const hono = (ai: any, extra: Config = {}) => {
        const config: Config = Object.assign(ai.layer().config, extra)
        const endpoint = config.endpoint ?? MCP_PATH
        const executer = createExecuter(config, ai.tools)
        const facts = (c: any): Facts => ({ method: c.req.method, path: c.req.path, isUpgrade: !!c.req.header('Upgrade'), endpoint, hooks: (config.hooks ?? []).map((hook) => [hook.path, !!hook.isOpen]) })
        _SUBS.set(config, executer.sub)
        return createMiddleware(async (c, next) => {
                const out = await executer.run(compile(facts(c)), c, next)
                if (out) return out as Response
        })
}

export const userSub = (c: any, config: Config): Promise<string> => _SUBS.get(config)?.(c) ?? Promise.resolve('')

export const plan = (facts: Facts) => explain(compile(facts), OPS)

export type { Config, Facts, Hook, Tools } from '@ai-ax/hono-share'
