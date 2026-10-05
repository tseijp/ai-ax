import { openPath } from './client'
export interface Route {
        path: string
        mode: string
        folder: boolean
}
const encode = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
export const readRoute = (): Route => {
        const mode = new URLSearchParams(location.search).get('q') ?? ''
        const path = openPath()
        return { path, mode: mode === 'home' ? '' : mode, folder: path !== '' && location.pathname.endsWith('/') }
}
export const fileOf = (route: Route = readRoute()): string => (route.folder ? '' : route.path)
export const urlOf = (mode: string, folder: string): string => {
        if (mode !== '') return `/?q=${encodeURIComponent(mode)}`
        return folder === '' ? '/' : `/${encode(folder)}/`
}
export const applyRoute = async (ai: any, route: Route = readRoute()) => {
        if (route.folder) return ai.open_folder({ path: route.path })
        return ai.set_mode({ mode: route.mode })
}
export const clearRoute = async (ai: any) => {
        if (ai.mode !== '' || ai.folder !== '') await ai.set_mode({ mode: '' })
}
export const watchUrl = (ai: any, file: string) => {
        const sync = () => {
                const to = urlOf(ai.mode, ai.folder)
                if (location.pathname + location.search !== to) history.pushState(null, '', to + location.hash)
        }
        const leave = () => {
                if (ai.mode === '' && ai.folder === '') return
                const to = urlOf(ai.mode, ai.folder)
                void clearRoute(ai)
                location.href = to
        }
        ai.data().observe(file === '' ? sync : leave)
        if (file === '') window.addEventListener('popstate', () => void applyRoute(ai))
}
