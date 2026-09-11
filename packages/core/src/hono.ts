import { createMiddleware } from 'hono/factory'
import { auth } from './hono/auth'
import { llm } from './hono/llm'
import { mcp } from './hono/mcp'
import { party } from './hono/party'
import { LLM_PATH, MCP_PATH } from './const'
import type { Ai } from './types'
import type { Config } from './types'
export const hono = (ai: Ai<any>, extra: Partial<Config> = {}) => {
        const config = Object.assign(ai.config, extra) as Config
        const one = { auth: auth(config), party: party(config), mcp: mcp(config), llm: llm(config) }
        return createMiddleware(async (c, next) => {
                const dispatch = () => {
                        if (c.req.path.startsWith('/parties/')) return one.party(c, next)
                        if (c.req.path === (config.endpoint ?? MCP_PATH)) return one.mcp(c, next)
                        if (c.req.path === (config.relay ?? LLM_PATH) && c.req.method === 'POST') return one.llm(c, next)
                        return next()
                }
                let out: any = undefined
                await one.auth(c, async () => void (out = await dispatch()))
                if (out) return out as Response
        })
}
