export const MAX_PATH = 512
export const MAX_WRITE = 5242880
const ctrl = (s: string) => Array.from(s).some((c) => c.charCodeAt(0) < 32)
const bad = (seg: string) => seg === '..' || seg.startsWith('.') || ctrl(seg)
type R2Bucket = any
export const normalize = (path: string): string => {
        if (typeof path !== 'string' || path.length > MAX_PATH) return ''
        const segs = path.split('/').filter((s) => s !== '' && s !== '.')
        if (segs.length === 0 || segs.some(bad)) return ''
        return segs.join('/')
}
export const binary = (text: string) => Array.from(text.slice(0, 4096)).some((c) => c.charCodeAt(0) === 0)
const types: Record<string, string> = {
        html: 'text/html;charset=utf-8',
        htm: 'text/html;charset=utf-8',
        svg: 'image/svg+xml;charset=utf-8',
        css: 'text/css;charset=utf-8',
        js: 'text/javascript;charset=utf-8',
        mjs: 'text/javascript;charset=utf-8',
        json: 'application/json;charset=utf-8',
        md: 'text/markdown;charset=utf-8',
        csv: 'text/csv;charset=utf-8',
        xml: 'application/xml;charset=utf-8',
        yaml: 'text/yaml;charset=utf-8',
        yml: 'text/yaml;charset=utf-8',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        gif: 'image/gif',
        webp: 'image/webp',
        mp4: 'video/mp4',
        webm: 'video/webm',
        mp3: 'audio/mpeg',
        wav: 'audio/wav',
        pdf: 'application/pdf',
        wasm: 'application/wasm',
}
export const mime = (path: string): string => types[(path.split('.').pop() ?? '').toLowerCase()] ?? 'text/plain;charset=utf-8'
export const putObject = (bucket: R2Bucket, key: string, body: any, meta: { type?: string; kind?: string; site?: string } = {}) => {
        const custom: Record<string, string> = {}
        if (meta.kind) custom.kind = meta.kind
        if (meta.site) custom.site = meta.site
        return bucket.put(key, body, { httpMetadata: meta.type ? { contentType: meta.type } : undefined, customMetadata: Object.keys(custom).length ? custom : undefined })
}
