import { StreamableHTTPTransport } from '@hono/mcp'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { env } from 'hono/adapter'
import { getServerByName, routePartykitRequest } from 'partyserver'
import { BINDING, TRUST } from '@ai-ax/share'
import type { Config } from '@ai-ax/hono-share'

const _VERSION = '1.0.0'

const _ROOM = 3

export const createRelay = (config: Config) => {
        const _name = () => config.binding ?? BINDING
        const call = async (c: any, room: string, key: string, name: string, input: any) => {
                const stub = await getServerByName(env<any>(c)[_name()], room)
                const res = await stub.fetch('https://internal/act', { method: 'POST', headers: { [TRUST]: key }, body: JSON.stringify({ name, input }) })
                return res.json()
        }
        return {
                call,
                alias(c: any) {
                        const segs = new URL(c.req.url).pathname.split('/')
                        return segs[_ROOM - 1] === _name() ? decodeURIComponent(segs[_ROOM] ?? '') : null
                },
                async party(c: any, room: string) {
                        const url = new URL(c.req.url)
                        const segs = url.pathname.split('/')
                        segs[_ROOM] = encodeURIComponent(room)
                        url.pathname = segs.join('/')
                        return (await routePartykitRequest(new Request(url, c.req.raw), env(c))) ?? c.text('Not Found', 404)
                },
                async mcp(c: any, room: string, key: string, tools: { name: string; description: string; input: any }[]) {
                        const server = new McpServer({ name: config.name ?? 'aiax', version: config.version ?? _VERSION })
                        const transport = new StreamableHTTPTransport()
                        for (const tool of tools) server.registerTool(tool.name, { description: tool.description, inputSchema: { ...tool.input } }, async (input: any) => ({ content: [{ type: 'text' as const, text: JSON.stringify(await call(c, room, key, tool.name, input)) }] }))
                        await server.connect(transport)
                        return transport.handleRequest(c)
                },
        }
}
