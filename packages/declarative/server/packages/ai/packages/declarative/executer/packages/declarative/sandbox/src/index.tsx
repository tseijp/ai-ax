import { idOf, isBound, wrap } from '@ai-ax/server-ai-executer-sandbox-procedural-wrap'
import type { Devices } from '@ai-ax/server-ai-share'

const _DATE = '2026-01-01'

export const createSandbox = () => ({
        async spawn({ path, service, allow }: { path: string; service: string; allow: string[] }, source: string | null, timeout: number, { loader, host }: Devices) {
                if (source === null) return Promise.reject(new Error(`not found: ${path}`))
                if (!isBound(source, service)) return Promise.reject(new Error(`not bound to ${service}: ${path}`))
                if (!loader || !host) return Promise.reject(new Error('no sandbox'))
                const worker = loader.get(idOf(path, source), () => ({ compatibilityDate: _DATE, mainModule: 'run.js', modules: { 'run.js': wrap(allow), 'main.js': source }, env: { HOST: host }, globalOutbound: null }))
                const res: Response = await worker.getEntrypoint().fetch('https://sandbox/run', { signal: AbortSignal.timeout(timeout) })
                return res.json()
        },
})
