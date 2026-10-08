import { BASE } from '../const'
export const encode = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
export const url = (path: string) => `${BASE}/${encode(path)}`
export const editorUrl = (self: string, kind: string, id: string): string => {
        if (kind === self) return `${location.origin}/${encode(id)}`
        const host = location.host.replace(new RegExp(`^${self}(?=[.-])`), kind)
        const origin = host === location.host ? `https://${kind}.glre.dev` : `https://${host}`
        return `${origin}/${encode(id)}`
}
