import { StreamableHTTPTransport } from '@hono/mcp'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { env } from 'hono/adapter'
import { getServerByName, routePartykitRequest } from 'partyserver'
import { BINDING } from '@ai-ax/share'
import type { Config } from '@ai-ax/hono-share'

const _VERSION = '1.0.0'

export const createRelay = (config: Config) => {
        const _binding = (c: any) => env<any>(c)[config.binding ?? BINDING]
        const call = async (c: any, room: string, name: string, input: any) => {
                const stub = await getServerByName(_binding(c), room)
                const res = await stub.fetch('https://internal/act', { method: 'POST', body: JSON.stringify({ name, input }) })
                return res.json()
        }
        return {
                call,
                async party(c: any, sub: string) {
                        const url = new URL(c.req.url)
                        const segs = url.pathname.split('/')
                        if (!sub) return c.text('Unauthorized', 401)
                        if (segs[2] !== (config.binding ?? BINDING)) return c.text('Not Found', 404)
                        segs[3] = encodeURIComponent(config.room?.(sub, decodeURIComponent(segs[3] ?? '')) ?? sub)
                        url.pathname = segs.join('/')
                        return (await routePartykitRequest(new Request(url, c.req.raw), env(c))) ?? c.text('Not Found', 404)
                },
                async mcp(c: any, grant: { sub: string; path: string }, tools: { name: string; description: string; input: any }[]) {
                        const room = config.room?.(grant.sub, grant.path) ?? grant.sub
                        const owner = config.own ? await config.own({ env: env(c), sub: grant.sub, path: grant.path }) : grant.sub
                        const server = new McpServer({ name: config.name ?? 'aiax', version: config.version ?? _VERSION })
                        const transport = new StreamableHTTPTransport()
                        if (!grant.sub) return c.text('Unauthorized', 401)
                        if (!owner) return c.text('Forbidden', 403)
                        for (const tool of tools) server.registerTool(tool.name, { description: tool.description, inputSchema: { ...tool.input } }, async (input: any) => ({ content: [{ type: 'text' as const, text: JSON.stringify(await call(c, room, tool.name, input)) }] }))
                        await server.connect(transport)
                        return transport.handleRequest(c)
                },
        }
}
