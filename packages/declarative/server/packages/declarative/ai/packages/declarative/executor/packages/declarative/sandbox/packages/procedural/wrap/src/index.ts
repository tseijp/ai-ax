export const wrap = (allow: string[]) => `import main from './main.js'
const _ALLOW = ${JSON.stringify(allow)}
export default {
        async fetch() {
                const logs = []
                const started = Date.now()
                const say = (...parts) => void logs.push(parts.map((part) => (typeof part === 'string' ? part : JSON.stringify(part))).join(' '))
                const send = globalThis.fetch
                const call = (name, input) => send('https://host/act', { method: 'POST', body: JSON.stringify({ name, input: input ?? {} }) }).then((res) => res.json()).then((out) => (out.ok ? out.result : Promise.reject(new Error(out.error))))
                const MCP = Object.fromEntries(_ALLOW.map((name) => [name, (input) => call(name, input)]))
                globalThis.console = { log: say, info: say, warn: say, error: say, debug: say }
                const out = await Promise.resolve().then(() => main(MCP)).then((value) => ({ value: value ?? null }), (error) => ({ error: String(error?.message ?? error) }))
                return Response.json({ ...out, logs, ms: Date.now() - started })
        },
}
`
