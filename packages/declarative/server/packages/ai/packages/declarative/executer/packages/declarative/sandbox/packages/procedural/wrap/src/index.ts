import { PRAGMA } from '@ai-ax/server-ai-share'

export const isBound = (source: string, service: string) => source.split('\n').some((line) => line.trim() === `${PRAGMA} ${service}`)

export const wrap = (allow: string[]) => `import main from './main.js'
const ALLOW = ${JSON.stringify(allow)}
export default {
        async fetch() {
                const logs = []
                const started = Date.now()
                const say = (...parts) => void logs.push(parts.map((part) => (typeof part === 'string' ? part : JSON.stringify(part))).join(' '))
                const send = globalThis.fetch
                const call = (name, input) => send('https://host/act', { method: 'POST', body: JSON.stringify({ name, input: input ?? {} }) }).then((res) => res.json()).then((out) => (out.ok ? out.result : Promise.reject(new Error(out.error))))
                const MCP = Object.fromEntries(ALLOW.map((name) => [name, (input) => call(name, input)]))
                globalThis.console = { log: say, info: say, warn: say, error: say, debug: say }
                const out = await Promise.resolve().then(() => main(MCP)).then((value) => ({ value: value ?? null }), (error) => ({ error: String(error?.message ?? error) }))
                return Response.json({ ...out, logs, ms: Date.now() - started })
        },
}
`

export const idOf = (path: string, source: string) => `${path}:${source.length}:${[...source].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 7)}`
