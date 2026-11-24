export const TRUST = 'x-ai-ax-trust'

const _TAG = 'ai-ax.internal'

export const trustOf = async (secret: string): Promise<string> => {
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${secret}:${_TAG}`))
        return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export const configure = <T extends { settings: Record<string, any> }>(ai: T, config: Record<string, any> = {}): T => {
        Object.assign(ai.settings, config)
        return ai
}
