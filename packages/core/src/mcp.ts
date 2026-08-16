import { StreamableHTTPTransport } from '@hono/mcp'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { env } from 'hono/adapter'
import { createMiddleware } from 'hono/factory'
import { getServerByName } from 'partyserver'
import { readGrant } from './auth'
import { BINDING, MCP_VERSION, PATH_HEADER, SUB_HEADER } from './const'
import type { Call } from './client/action'
import type { ActionDef, AxConfig, Grant } from './types'
export const grantOf = (request: Request): Grant => {
        return {
                sub: request.headers.get(SUB_HEADER) ?? '',
                path: decodeURIComponent(request.headers.get(PATH_HEADER) ?? ''),
        }
}
export const serve = async (request: Request, call: Call): Promise<Response> => {
        if (request.method !== 'POST') return new Response('Not Found', { status: 404 })
        const { name, input } = (await request.json()) as { name: string; input: any }
        return Response.json({ ok: true, result: await call(name, input) })
}
const callRoom = async (binding: any, room: string, grant: Grant, name: string, input: any) => {
        const stub = await getServerByName(binding, room)
        const headers = { [SUB_HEADER]: grant.sub, [PATH_HEADER]: encodeURIComponent(grant.path) }
        const res = await stub.fetch('https://internal/act', { method: 'POST', headers, body: JSON.stringify({ name, input }) })
        return res.json()
}
export const mcp = (config: AxConfig, actions: Map<string, ActionDef>) => {
        return createMiddleware(async (c) => {
                const grant = await readGrant(c, config)
                const sub = grant?.sub ?? ''
                const path = grant?.path ?? ''
                let room = config.lobby ?? ''
                if (grant || !room) {
                        if (!sub) return c.text('Unauthorized', 401)
                        room = await config.own(env(c), sub, path)
                        if (!room) return c.text('Forbidden', 403)
                }
                const server = new McpServer({ name: config.name, version: config.version ?? MCP_VERSION })
                const transport = new StreamableHTTPTransport()
                actions.forEach((def, name) =>
                        server.registerTool(name, { description: def.description, inputSchema: { ...def.input } }, async (input: any) => {
                                const result = await callRoom(env<any>(c)[config.binding ?? BINDING], room, { sub, path }, name, input)
                                return { content: [{ type: 'text' as const, text: JSON.stringify(result) }] }
                        }),
                )
                await server.connect(transport)
                return transport.handleRequest(c)
        })
}
