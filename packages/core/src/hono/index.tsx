import { createMiddleware } from 'hono/factory'
import { auth, userSub } from './auth'
import { llm } from './llm'
import { mcp } from './mcp'
import { party } from './party'
import { LLM_PATH, MCP_PATH } from '../utils/const'
import type { Ai, Config } from 'ai-ax'
const AUTH_PATH = '/api/auth/'
const isPage = (c: any) => c.req.method === 'GET' && !c.req.header('Upgrade') && !c.req.path.startsWith('/api/') && !c.req.path.startsWith('/parties/')
export const hono = (ai: Ai<any>, extra: Partial<Config> = {}) => {
        const config = Object.assign(ai.config, extra) as Config
        const one = { auth: auth(config), party: party(config), mcp: mcp(ai, config), llm: llm(config) }
        const login = (c: any) => config.login?.(c) ?? `${AUTH_PATH}signin?callbackUrl=${encodeURIComponent(c.req.url)}`
        const guard = async (c: any) => {
                if (await config.open?.(c)) return null
                if (await userSub(c, config)) return null
                return isPage(c) ? c.redirect(login(c)) : c.text('Unauthorized', 401)
        }
        return createMiddleware(async (c, next) => {
                const dispatch = async () => {
                        if (c.req.path.startsWith(AUTH_PATH)) return next()
                        if (c.req.path === (config.endpoint ?? MCP_PATH)) return one.mcp(c, next)
                        const denied = await guard(c)
                        if (denied) return denied
                        if (c.req.path.startsWith('/parties/')) return one.party(c, next)
                        if (c.req.path === (config.relay ?? LLM_PATH) && c.req.method === 'POST') return one.llm(c, next)
                        return next()
                }
                let out: any = undefined
                await one.auth(c, async () => void (out = await dispatch()))
                if (out) return out as Response
        })
}
export { userSub } from './auth'
