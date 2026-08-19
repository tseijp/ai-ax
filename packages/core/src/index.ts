import { createMiddleware } from 'hono/factory'
import { actions } from './action'
import { auth } from './auth'
import { llm } from './llm'
import { mcp } from './mcp'
import { party } from './party'
import { AiaxServer } from './server'
import { LLM_PATH, MCP_PATH } from './const'
import type { Config } from './types'
export { action, actions, bind, data, init, side } from './action'
export { ownSelf, ownSite } from './auth'
export { grantOf } from './mcp'
export { AiaxServer } from './server'
export { ALIAS, BINDING } from './const'
export type { Call } from './action'
export type { ActMeta, ActionDef, Config, Cookie, Grant, Own, Side } from './types'
export const createAiax = (config: Config) => {
        const one = { auth: auth(config), party: party(config), mcp: mcp(config, actions), llm: llm(config) }
        const all = createMiddleware(async (c, next) => {
                const dispatch = () => {
                        if (c.req.path.startsWith('/parties/')) return one.party(c, next)
                        if (c.req.path === (config.endpoint ?? MCP_PATH)) return one.mcp(c, next)
                        if (c.req.path === LLM_PATH && c.req.method === 'POST') return one.llm(c, next)
                        return next()
                }
                let out: any = undefined
                await one.auth(c, async () => void (out = await dispatch()))
                if (out) return out as Response
        })
        return {
                config,
                Server: AiaxServer,
                all: () => all,
                auth: () => one.auth,
                party: () => one.party,
                mcp: () => one.mcp,
                llm: () => one.llm,
        }
}
