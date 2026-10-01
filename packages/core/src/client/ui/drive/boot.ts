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
                await ai.sync_files({})
                if (file === '') applyRoute(ai, route)
                if (file !== '') clearRoute(ai)
                watchUrl(ai, file)
                await synced?.()
                void runIntent(ai)
        }
        wire?.(file)
        if (file === '') applyRoute(ai, route)
        return { file, path: file, synced: done }
}
