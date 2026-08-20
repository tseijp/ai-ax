import { createMiddleware } from 'hono/factory'
import { auth } from './worker/auth'
import { llm } from './worker/llm'
import { mcp } from './worker/mcp'
import { party } from './worker/party'
import { LLM_PATH, MCP_PATH } from './const'
import type { Config } from './types'
export { ownSelf, ownSite } from './worker/auth'
export const createAiax = (config: Config) => {
        const one = { auth: auth(config), party: party(config), mcp: mcp(config), llm: llm(config) }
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
                all: () => all,
                auth: () => one.auth,
                party: () => one.party,
                mcp: () => one.mcp,
                llm: () => one.llm,
        }
}
