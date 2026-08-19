import { matchmake } from './lobby'
export const ownRoom = () => (_env: any, sub: string, path: string) => {
        if (path === 'lobby') return 'lobby'
        if (path.startsWith('m-')) return path
        return sub
}
export const route = (server: any, request: Request) => {
        const type = new URL(request.url).searchParams.get('match')
        if (!type) return
        return matchmake(server.ctx.storage, type, request)
}
