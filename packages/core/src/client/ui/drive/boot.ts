import { runIntent } from './intent'
import { applyRoute, fileOf, readRoute, watchUrl } from './route'
export interface BootInput {
        lobby: string
        wire?: (file: string) => void
        synced?: () => Promise<any> | void
}
export interface BootRoute {
        file: string
        room?: string
        path?: string
        synced: () => Promise<void>
}
export const bootShell = (ai: any, { lobby, wire, synced }: BootInput): BootRoute => {
        const route = readRoute()
        const file = fileOf(route)
        const done = async () => {
                await ai.sync_files({})
                applyRoute(ai, route)
                await synced?.()
                void runIntent(ai)
        }
        wire?.(file)
        watchUrl(ai, file)
        if (file === '') return { file, room: lobby, synced: done }
        return { file, path: file, synced: done }
}
