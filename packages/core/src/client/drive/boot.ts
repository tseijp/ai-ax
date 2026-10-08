import { atom, setAtom, useAtomValue } from '../share/react/atom'
import { isDrive, readRoute, urlOf } from './utils/route'
import type { Route } from './types'
export interface BootInput {
        wire?: (file: string) => void
        synced?: (file: string) => Promise<any> | void
}
const hooks: BootInput = {}
const bootAtom = atom(false)
let wired: string | null = null
let seen: string | null = null
let ready: Promise<any> = Promise.resolve()
let busy = 0
let last: Route = { mode: '', folder: '', file: '' }
const stateOf = (ai: any): Route => ({ mode: ai.mode ?? '', folder: ai.folder ?? '', file: ai.file ?? '' })
const remember = (ai: any) => {
        const route = stateOf(ai)
        if (route.file === '' && isDrive(route.mode)) last = route
}
const wire = (file: string) => {
        if (file === wired) return
        wired = file
        hooks.wire?.(file)
}
const enter = (ai: any) => {
        const { file } = stateOf(ai)
        if (file === seen) return ready
        if (seen !== null) ai.history().clear()
        seen = file
        wire(file)
        ready = Promise.resolve(hooks.synced?.(file))
        return ready
}
const mirror = (ai: any, isBack: boolean) => {
        const to = urlOf(stateOf(ai)) + location.hash
        if (location.pathname + location.search + location.hash === to) return
        if (isBack) return history.replaceState(null, '', to)
        history.pushState(null, '', to)
}
const apply = (ai: any, { mode, folder, file }: Route) => {
        const path = ai.actions.has('set_file') ? file : ''
        if (path !== stateOf(ai).file) return ai.set_file({ path, mode, folder })
        if (folder !== '') return ai.open_folder({ path: folder })
        return ai.set_mode({ mode })
}
const watch = (ai: any) => {
        const { mode, folder, file } = stateOf(ai)
        if (busy > 0) return
        if (file !== '' && (mode !== '' || folder !== '')) return void go(ai, { mode, folder })
        remember(ai)
        void enter(ai)
        mirror(ai, false)
}
export const go = async (ai: any, to: Partial<Route>, isBack = false) => {
        busy++
        await Promise.resolve(apply(ai, { mode: '', folder: '', file: '', ...to })).finally(() => void busy--)
        remember(ai)
        await enter(ai)
        if (busy === 0) mirror(ai, isBack)
}
export const back = (ai: any) => go(ai, last)
export const gotoFile = async (ai: any, path: string, name = '', input: any = {}) => {
        await go(ai, { file: path })
        if (typeof ai[name] === 'function') void ai[name](input)
}
export const useFile = (ai: any): string => (useAtomValue(bootAtom) ? (ai.file ?? '') : readRoute().file)
export const useBoot = () => useAtomValue(bootAtom)
export const bootShell = (ai: any, input: BootInput = {}) => {
        const route = readRoute()
        const synced = async () => {
                await go(ai, readRoute(), true)
                setAtom(bootAtom, true)
                await ai.sync_files({})
                ai.data().observe(() => watch(ai))
                window.addEventListener('popstate', () => void go(ai, readRoute(), true))
        }
        Object.assign(hooks, input)
        wire(route.file)
        if (route.file === '') void apply(ai, route)
        return { synced }
}
