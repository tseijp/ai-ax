import { StreamableHTTPTransport } from '@hono/mcp'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { env } from 'hono/adapter'
import { createMiddleware } from 'hono/factory'
import { getServerByName } from 'partyserver'
import { readGrant } from './auth'
import { BINDING, PATH_HEADER, SUB_HEADER } from '../const'
import type { ActionDef, Ai, Config, Grant } from '../types'
const MCP_VERSION = '1.0.0'
const callRoom = async (binding: any, room: string, grant: Grant, name: string, input: any) => {
        const stub = await getServerByName(binding, room)
        const headers = { [SUB_HEADER]: grant.sub, [PATH_HEADER]: encodeURIComponent(grant.path) }
        const res = await stub.fetch('https://internal/act', { method: 'POST', headers, body: JSON.stringify({ name, input }) })
        return res.json()
}
export const mcp = (ai: Ai<any>, config: Config) => {
        return createMiddleware(async (c) => {
                const grant = await readGrant(c, config)
                const sub = grant?.sub ?? ''
                const path = grant?.path ?? ''
                let room = config.lobby ?? ''
                if (grant || !room) {
                        if (!sub) return c.text('Unauthorized', 401)
                        room = await (config.own ?? (() => ''))({ env: env(c), sub, path })
                        if (!room) return c.text('Forbidden', 403)
                }
                const server = new McpServer({ name: config.name ?? 'aiax', version: config.version ?? MCP_VERSION })
                const transport = new StreamableHTTPTransport()
                ai.actions.forEach((def: ActionDef, name: string) =>
                        server.registerTool(name, { description: def.description, inputSchema: { ...def.input } }, async (input: any) => {
                                const result = await callRoom(env<any>(c)[config.binding ?? BINDING], room, { sub, path }, name, input)
                                return { content: [{ type: 'text' as const, text: JSON.stringify(result) }] }
                        }),
                )
                await server.connect(transport)
                return transport.handleRequest(c)
        })
}
