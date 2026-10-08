import { PAGES } from '../const'
import type { Route } from '../types'
const encode = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
export const openPath = (): string => location.pathname.split('/').filter(Boolean).map(decodeURIComponent).join('/')
export const isDrive = (mode: string) => !PAGES.includes(mode)
export const readRoute = (): Route => {
        const path = openPath()
        const q = new URLSearchParams(location.search).get('q') ?? ''
        if (path === '') return { mode: q === 'home' ? '' : q, folder: '', file: '' }
        if (location.pathname.endsWith('/')) return { mode: '', folder: path, file: '' }
        return { mode: '', folder: '', file: path }
}
export const urlOf = ({ mode, folder, file }: Route): string => {
        if (file !== '') return `/${encode(file)}`
        if (mode !== '') return `/?q=${encodeURIComponent(mode)}`
        return folder === '' ? '/' : `/${encode(folder)}/`
}
