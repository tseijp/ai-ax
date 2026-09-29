import { openPath } from './client'
export interface Route {
        path: string
        mode: string
        folder: boolean
        query: boolean
}
const encode = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
export const readRoute = (): Route => {
        const q = new URLSearchParams(location.search)
        const path = openPath()
        const folder = path !== '' && location.pathname.endsWith('/')
        const mode = q.get('q') ?? ''
        return { path, mode: mode === 'home' ? '' : mode, folder, query: q.has('q') }
}
export const fileOf = (route: Route): string => (route.folder ? '' : route.path)
export const applyRoute = (ai: any, route: Route) => {
        if (route.folder) return void ai.open_folder({ path: route.path })
        if (route.query) return void ai.set_mode({ mode: route.mode })
}
export const urlOf = (ai: any, file: string): string => {
        if (ai.mode === 'edit') return `/${encode(file)}`
        if (ai.mode === '') return ai.folder === '' ? '/?q=home' : `/${encode(ai.folder)}/`
        return `/?q=${encodeURIComponent(ai.mode)}`
}
export const watchUrl = (ai: any, file: string) => {
        let last = ''
        const sync = () => {
                const to = urlOf(ai, file)
                if (to === last) return
                last = to
                if (location.pathname + location.search !== to) history.pushState(null, '', to + location.hash)
        }
        ai.data().observe(sync)
        window.addEventListener('popstate', () => applyRoute(ai, readRoute()))
}
