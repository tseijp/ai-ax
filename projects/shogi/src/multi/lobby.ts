// @MEMO 近レートマッチング (lobby DO 側)。待機 room table を DO storage に保持し、match.ts / rate.ts とセットで削除し昇級システムへ差し替え可能
import type { Side } from '../game'
interface Entry {
        ticket: string
        rate: number
        time: number
        at: number
}
const TTL = 30_000
const alive = (queue: Entry[]) => queue.filter((e) => Date.now() - e.at < TTL)
const pick = (queue: Entry[], rate: number, time: number) => {
        const list = queue.filter((e) => e.time === time)
        list.sort((a, b) => Math.abs(a.rate - rate) - Math.abs(b.rate - rate))
        return list[0] ?? null
}
const join = async (storage: any, body: any) => {
        const pair = body.ticket ? await storage.get(`pair:${body.ticket}`) : null
        if (pair) {
                await storage.delete(`pair:${body.ticket}`)
                return pair
        }
        const queue = alive(((await storage.get('queue')) ?? []) as Entry[]).filter((e) => e.ticket !== body.ticket)
        const found = pick(queue, body.rate ?? 0, body.time ?? 0)
        if (found) {
                const room = `m-${crypto.randomUUID()}`
                const seat: Side = Math.random() < 0.5 ? 'sente' : 'gote'
                await storage.put(`pair:${found.ticket}`, { room, seat })
                await storage.put('queue', queue.filter((e) => e !== found))
                return { room, seat: seat === 'sente' ? 'gote' : 'sente' }
        }
        const ticket = body.ticket || crypto.randomUUID()
        await storage.put('queue', [...queue, { ticket, rate: body.rate ?? 0, time: body.time ?? 0, at: Date.now() }])
        return { ticket }
}
const leave = async (storage: any, body: any) => {
        const queue = (((await storage.get('queue')) ?? []) as Entry[]).filter((e) => e.ticket !== body.ticket)
        await storage.put('queue', queue)
        return {}
}
export const matchmake = async (storage: any, type: string, request: Request): Promise<Response> => {
        const body = await request.json().catch(() => ({}))
        if (type === 'join') return Response.json(await join(storage, body))
        if (type === 'leave') return Response.json(await leave(storage, body))
        return Response.json({})
}
