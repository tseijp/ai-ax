import { atom, setAtom, useAtomValue } from '../utils/atom'
import { isDrive, readRoute, urlOf } from './utils/url'
import type { Route } from './types'
export interface BootInput {
        wire?: (file: string) => void
        synced?: (file: string) => Promise<any> | void
}
const stateOf = (ai: any): Route => ({ mode: ai.mode ?? '', folder: ai.folder ?? '', file: ai.file ?? '' })
export const createBoot = (ai: any) => {
        const booted = atom(false)
        let hooks: BootInput = {}
        let wired: string | null = null
        let seen: string | null = null
        let ready: Promise<any> = Promise.resolve()
        let busy = 0
        let last: Route = { mode: '', folder: '', file: '' }
        const remember = () => {
                const route = stateOf(ai)
                if (route.file === '' && isDrive(route.mode)) last = route
        }
        const wire = (file: string) => {
                if (file === wired) return
                wired = file
                hooks.wire?.(file)
        }
        const enter = () => {
                const { file } = stateOf(ai)
                if (file === seen) return ready
                if (seen !== null) ai.history().clear()
                seen = file
                wire(file)
                ready = Promise.resolve(hooks.synced?.(file))
                return ready
        }
        const mirror = (isBack: boolean) => {
                const to = urlOf(stateOf(ai)) + location.hash
                if (location.pathname + location.search + location.hash === to) return
                if (isBack) return history.replaceState(null, '', to)
                history.pushState(null, '', to)
        }
        const apply = ({ mode, folder, file }: Route) => {
                const path = ai.actions.has('set_file') ? file : ''
                if (path !== stateOf(ai).file) return ai.set_file({ path, mode, folder })
                if (folder !== '') return ai.open_folder({ path: folder })
                return ai.set_mode({ mode })
        }
        const go = async (to: Partial<Route>, isBack = false) => {
                busy++
                await Promise.resolve(apply({ mode: '', folder: '', file: '', ...to })).finally(() => void busy--)
                remember()
                await enter()
                if (busy === 0) mirror(isBack)
        }
        const watch = () => {
                const { mode, folder, file } = stateOf(ai)
                if (busy > 0) return
                if (file !== '' && (mode !== '' || folder !== '')) return void go({ mode, folder })
                remember()
                void enter()
                mirror(false)
        }
        const back = () => go(last)
        const gotoFile = async (path: string, name = '', input: any = {}) => {
                await go({ file: path })
                if (typeof ai[name] === 'function') void ai[name](input)
        }
        const bootShell = (input: BootInput = {}) => {
                const route = readRoute()
                const synced = async () => {
                        await go(readRoute(), true)
                        setAtom(booted, true)
                        await ai.sync_files({})
                        ai.data().observe(watch)
                        window.addEventListener('popstate', () => void go(readRoute(), true))
                }
                hooks = input
                wire(route.file)
                if (route.file === '') void apply(route)
                return { synced }
        }
        const useBoot = () => useAtomValue(booted)
        const useFile = (): string => (useAtomValue(booted) ? (ai.file ?? '') : readRoute().file)
        return { go, back, gotoFile, bootShell, useBoot, useFile }
}
export type Boot = ReturnType<typeof createBoot>
