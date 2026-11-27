import { idOf, isBound, wrap } from '@ai-ax/server-ai-executor-sandbox-wrap'
import type { Devices } from '@ai-ax/server-ai-share'

const _DATE = '2026-01-01'

export const createSandbox = () => ({
        isBound: (source: string, service: string) => isBound(source, service),
        async spawn({ path, allow }: { path: string; allow: string[] }, source: string, timeout: number, { loader, host }: Devices) {
                if (!loader || !host) return Promise.reject(new Error('no sandbox'))
                const worker = loader.get(idOf(path, source), () => ({ compatibilityDate: _DATE, mainModule: 'run.js', modules: { 'run.js': wrap(allow), 'main.js': source }, globalOutbound: host }))
                const res: Response = await worker.getEntrypoint().fetch('https://sandbox/run', { signal: AbortSignal.timeout(timeout) })
                return res.json()
        },
})
