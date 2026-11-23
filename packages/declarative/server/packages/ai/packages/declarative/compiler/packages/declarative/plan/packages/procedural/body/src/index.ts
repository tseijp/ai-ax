import type { Op } from '@ai-ax/server-ai-share'

export const TOKEN = { $acc: '' }

export const bodyOf = ({ model, maxTokens, system, messages, prompt, url, name }: Op) => ({
        model,
        max_tokens: maxTokens,
        stream: true,
        fallbacks: 'default',
        ...(system ? { system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }] } : {}),
        messages: [...messages, { role: 'user', content: prompt }],
        mcp_servers: [{ type: 'url', url, name, authorization_token: TOKEN }],
        tools: [{ type: 'mcp_toolset', mcp_server_name: name }],
})
