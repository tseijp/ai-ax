import { env } from 'hono/adapter'
import { createMiddleware } from 'hono/factory'
import { streamText } from 'hono/streaming'
import { signGrant, userSub } from './auth'
import { callClaude, converse } from './claude'
import { MAX_TURNS, MCP_PATH } from '../const'
import type { Config } from '../types'
const CLAUDE_MODEL = 'claude-sonnet-5'
const CLAUDE_URL = 'https://api.anthropic.com/v1/messages'
const MAX_TOKENS = 32000
export const llm = (config: Config) => {
        return createMiddleware(async (c) => {
                const sub = await userSub(c)
                const { path = '', prompt, model = '', messages: past = [] } = await c.req.json<{ path?: string; prompt: string; model?: string; messages?: any[] }>()
                const open = !!config.lobby && !path
                if (!open && !sub) return c.text('Unauthorized', 401)
                if (!open && !(await (config.own ?? (() => ''))({ env: env(c), sub, path }))) return c.text('Forbidden', 403)
                const host = config.host ?? c.req.header('x-original-host') ?? c.req.header('x-forwarded-host') ?? new URL(c.req.url).host
                const ai = { key: config.apiKey?.(env(c)) ?? '', api: config.claude ?? CLAUDE_URL, name: config.name ?? 'aiax', url: `https://${host}${config.endpoint ?? MCP_PATH}`, model: model || config.model || CLAUDE_MODEL, system: config.system ?? '', maxTokens: config.maxTokens ?? MAX_TOKENS }
                const mint = () => (open ? Promise.resolve('') : signGrant(c, sub, path, config))
                const messages = [...past, { role: 'user', content: prompt }]
                const first = await callClaude(ai, await mint(), messages)
                if (!first.ok) return c.text(await first.text(), 500)
                return streamText(c, (stream) => converse(ai, mint, messages, first, (text) => stream.write(text), config.maxTurns ?? MAX_TURNS))
        })
}
