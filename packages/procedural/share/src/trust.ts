const _TAG = 'ai-ax.internal'

export const trustOf = async (secret: string): Promise<string> => {
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${secret}:${_TAG}`))
        return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}
