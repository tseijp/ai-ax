import { StreamableHTTPTransport } from '@hono/mcp'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js'
import { env } from 'hono/adapter'
import { getServerByName, routePartykitRequest } from 'partyserver'
import { BINDING, TRUST } from '@ai-ax/share'

export interface RelayConfig {
        name?: string
        version?: string
        binding?: string
}

const _VERSION = '1.0.0'

const _ROOM = 3

const _textOf = (value: any): string => (typeof value === 'string' ? value : JSON.stringify(value))

export const createRelay = (config: RelayConfig) => {
        const call = async (c: any, room: string, key: string, name: string, input: any) => {
                const _stub = await getServerByName(env<any>(c)[config.binding ?? BINDING], encodeURIComponent(room))
                const _res = await _stub.fetch('https://internal/act', { method: 'POST', headers: { [TRUST]: key }, body: JSON.stringify({ name, input }) })
                return _res.json()
        }
        return {
                call,
                async party(c: any, room: string) {
                        const _url = new URL(c.req.url)
                        const _segs = _url.pathname.split('/')
                        _segs[_ROOM] = encodeURIComponent(room)
                        _url.pathname = _segs.join('/')
                        return (await routePartykitRequest(new Request(_url, c.req.raw), env(c))) ?? c.text('Not Found', 404)
                },
                async mcp(c: any, room: string, key: string, tools: { name: string; description: string; input: any }[]) {
                        const _server = new McpServer({ name: config.name ?? 'aiax', version: config.version ?? _VERSION })
                        const _transport = new StreamableHTTPTransport()
                        const _names = tools.map((tool) => tool.name)
                        const _said = ({ ok, error, result }: any) => ({ content: [{ type: 'text' as const, text: _textOf(ok ? (result ?? 'ok') : error) }], isError: !ok || typeof result?.error === 'string' })
                        for (const tool of tools) _server.registerTool(tool.name, { description: tool.description, inputSchema: tool.input }, () => _said({ ok: true }))
                        _server.server.setRequestHandler(CallToolRequestSchema, async ({ params }) => _said(_names.includes(params.name) ? await call(c, room, key, params.name, params.arguments ?? {}) : { ok: false, error: `unknown tool: ${params.name}` }))
                        await _server.connect(_transport)
                        return _transport.handleRequest(c)
                },
        }
}
