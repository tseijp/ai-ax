import { runIntent } from './intent'
import { applyRoute, clearRoute, fileOf, readRoute, watchUrl } from './route'
export interface BootInput {
        wire?: (file: string) => void
        synced?: () => Promise<any> | void
}
export interface BootRoute {
        file: string
        path: string
        synced: () => Promise<void>
}
export const bootShell = (ai: any, { wire, synced }: BootInput = {}): BootRoute => {
        const route = readRoute()
        const file = fileOf(route)
        const done = async () => {
                if (file === '') await applyRoute(ai, route)
                if (file !== '') await clearRoute(ai)
                await ai.sync_files({})
                watchUrl(ai, file)
                await synced?.()
                void runIntent(ai)
        }
        wire?.(file)
        if (file === '') void applyRoute(ai, route)
        return { file, path: file, synced: done }
}
