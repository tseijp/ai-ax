import type { Files } from '@ai-ax/server-r2-executor'

const _ACTIVE = /html|svg|xml/

const _BINARY = 'application/octet-stream'

export const serve = async (files: Files, path: string, given: Headers): Promise<Response | null> => {
        const found = await files.get(path, given)
        if (!found) return null
        const { body, type, size, etag, range } = found
        const headers = new Headers({ 'content-type': type || _BINARY, etag: `"${etag}"`, 'accept-ranges': 'bytes', 'cache-control': 'private, no-cache', 'x-content-type-options': 'nosniff' })
        if (_ACTIVE.test(type)) headers.set('content-security-policy', 'sandbox')
        if (!body) return new Response(null, { status: 304, headers })
        if (!range) return new Response(body, { headers })
        const from = range.offset ?? size - (range.suffix ?? 0)
        const length = range.length ?? size - from
        headers.set('content-range', `bytes ${from}-${from + length - 1}/${size}`)
        headers.set('content-length', String(length))
        return new Response(body, { status: 206, headers })
}
