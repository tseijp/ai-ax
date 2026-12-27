import type { Files } from '@ai-ax/server-r2-executor'

const _SAFE = /^application\/pdf\b/

const _BINARY = 'application/octet-stream'

export const serve = async (files: Files, path: string, given: Headers, cache = 'private, no-cache'): Promise<Response> => {
        const found = path === '' ? null : await files.get(path, given)
        if (!found) return new Response('Not Found', { status: 404 })
        const { body, type, size, etag, range } = found
        const headers = new Headers({ 'content-type': type || _BINARY, etag: `"${etag}"`, 'accept-ranges': 'bytes', 'cache-control': cache, 'x-content-type-options': 'nosniff' })
        if (!_SAFE.test(type)) headers.set('content-security-policy', 'sandbox')
        if (!body) return new Response(null, { status: 304, headers })
        if (!range) return new Response(body, { headers })
        const from = range.offset ?? size - (range.suffix ?? 0)
        const length = range.length ?? size - from
        headers.set('content-range', `bytes ${from}-${from + length - 1}/${size}`)
        headers.set('content-length', String(length))
        return new Response(body, { status: 206, headers })
}
