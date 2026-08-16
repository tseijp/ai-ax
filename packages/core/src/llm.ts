import { env } from 'hono/adapter'
import { createMiddleware } from 'hono/factory'
import { streamText } from 'hono/streaming'
import { signGrant, userSub } from './auth'
import { callClaude, converse } from './claude'
import { CLAUDE_MODEL, CLAUDE_URL, MAX_TOKENS, MAX_TURNS, MCP_PATH } from './const'
import type { AxConfig } from './types'
export const llm = (config: AxConfig) => {
        return createMiddleware(async (c) => {
                const sub = await userSub(c)
                const { path = '', prompt } = await c.req.json<{ path?: string; prompt: string }>()
                const open = !!config.lobby && !path
                if (!open && !sub) return c.text('Unauthorized', 401)
                if (!open && !(await config.own(env(c), sub, path))) return c.text('Forbidden', 403)
                const host = c.req.header('x-original-host') ?? c.req.header('x-forwarded-host') ?? new URL(c.req.url).host
                const ai = { key: env<any>(c).ANTHROPIC_API_KEY, api: config.claude ?? CLAUDE_URL, name: config.name, url: `https://${host}${config.endpoint ?? MCP_PATH}`, model: config.model ?? CLAUDE_MODEL, system: config.system ?? '', maxTokens: config.maxTokens ?? MAX_TOKENS }
                const mint = () => (open ? Promise.resolve('') : signGrant(c, sub, path, config))
                const messages: any[] = [{ role: 'user', content: prompt }]
                const first = await callClaude(ai, await mint(), messages)
                if (!first.ok) return c.text(await first.text(), 500)
                return streamText(c, (stream) => converse(ai, mint, messages, first, (text) => stream.write(text), config.maxTurns ?? MAX_TURNS))
        })
}
