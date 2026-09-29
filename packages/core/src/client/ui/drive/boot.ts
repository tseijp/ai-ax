import { client } from '../../sync'
import { runIntent } from './intent'
import { applyRoute, fileOf, readRoute, watchUrl } from './route'
export interface BootInput {
        lobby: string
        wire?: (file: string) => void
        synced?: () => Promise<any> | void
}
export const bootShell = (ai: any, { lobby, wire, synced }: BootInput): string => {
        const route = readRoute()
        const file = fileOf(route)
        const done = async () => {
                await ai.sync_files({})
                applyRoute(ai, route)
                await synced?.()
                void runIntent(ai)
        }
        wire?.(file)
        client(ai, file === '' ? { room: lobby, synced: done } : { path: file, synced: done })
        watchUrl(ai, file)
        return file
}
