export interface Account {
        key: string
        api?: string
}

const _VERSION = '2023-06-01'

export const createClaude = (url: string, betas: string) => ({
        async post(body: string, { key, api }: Account, feed: (bytes: Uint8Array) => void) {
                const headers = { 'x-api-key': key, 'anthropic-version': _VERSION, 'anthropic-beta': betas, 'content-type': 'application/json' }
                const res = await fetch(api ?? url, { method: 'POST', headers, body })
                if (!res.ok) return [res.status, await res.text()]
                const reader = res.body!.getReader()
                for (let part = await reader.read(); !part.done; part = await reader.read()) feed(part.value)
                return null
        },
})
