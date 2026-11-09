import { StreamableHTTPTransport } from '@hono/mcp'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { env } from 'hono/adapter'
import { createMiddleware } from 'hono/factory'
import { getServerByName } from 'partyserver'
import { readGrant } from './auth'
import { BINDING } from '../utils/const'
import type { ActionDef, Ai, Config } from 'ai-ax'
const MCP_VERSION = '1.0.0'
const callRoom = async (binding: any, room: string, name: string, input: any) => {
        const stub = await getServerByName(binding, room)
        const res = await stub.fetch('https://internal/act', { method: 'POST', body: JSON.stringify({ name, input }) })
        return res.json()
}
export const mcp = (ai: Ai<any>, config: Config) => {
        return createMiddleware(async (c) => {
                const grant = await readGrant(c, config)
                const sub = grant?.sub ?? ''
                if (!sub) return c.text('Unauthorized', 401)
                if (config.own && !(await config.own({ env: env(c), sub, path: grant?.path ?? '' }))) return c.text('Forbidden', 403)
                const server = new McpServer({ name: config.name ?? 'aiax', version: config.version ?? MCP_VERSION })
                const transport = new StreamableHTTPTransport()
                ai.actions.forEach((def: ActionDef, name: string) =>
                        server.registerTool(name, { description: def.description, inputSchema: { ...def.input } }, async (input: any) => {
                                const result = await callRoom(env<any>(c)[config.binding ?? BINDING], sub, name, input)
                                return { content: [{ type: 'text' as const, text: JSON.stringify(result) }] }
                        }),
                )
                await server.connect(transport)
                return transport.handleRequest(c)
        })
}
