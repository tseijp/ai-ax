import { wrap } from '@ai-ax/server-ai-executor-sandbox-wrap'
import type { Devices } from '@ai-ax/server-ai-share'

const _DATE = '2026-01-01'

export const createSandbox = () => ({
        async spawn([key, source, allow, timeout]: any[], { loader, host }: Devices) {
                if (!loader || !host) return Promise.reject(new Error('no sandbox'))
                const modules = { 'run.js': wrap(allow), 'main.js': source }
                const worker = loader.get(`${host.id ?? ''}:${allow}:${key}`, () => ({ compatibilityDate: _DATE, mainModule: 'run.js', modules, globalOutbound: host }))
                const res: Response = await worker.getEntrypoint().fetch('https://sandbox/run', { signal: AbortSignal.timeout(timeout) })
                return res.json()
        },
})
