import { SLOT, acc } from '@ai-ax/share'

const _SYSTEM = [{ type: 'text', text: SLOT.system, cache_control: { type: 'ephemeral' } }]

export const bodyOf = (isPlain: boolean) => ({
        model: SLOT.model,
        max_tokens: SLOT.maxTokens,
        stream: true,
        fallbacks: 'default',
        ...(isPlain ? {} : { system: _SYSTEM }),
        messages: SLOT.turns,
        mcp_servers: [{ type: 'url', url: SLOT.url, name: SLOT.name, authorization_token: acc('token') }],
        tools: [{ type: 'mcp_toolset', mcp_server_name: SLOT.name }],
})
