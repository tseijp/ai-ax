// @MEMO 近レートマッチング (client 側)。lobby.ts / rate.ts とセットで削除し昇級システムへ差し替え可能
import { rateOf } from './rate'
import type { Side } from '../game'
export interface Found {
        room: string
        seat: Side
}
const call = async (type: string, body: object): Promise<any> => {
        const res = await fetch(`/parties/v1/lobby?path=lobby&match=${type}`, { method: 'POST', body: JSON.stringify(body) })
        return res.json()
}
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
export const seek = async (time: number, live: () => boolean): Promise<Found | null> => {
        let ticket = ''
        while (live()) {
                const found = await call('join', { ticket, time, rate: rateOf() })
                if (found.room) return found
                ticket = found.ticket
                await wait(2000)
        }
        if (ticket) void call('leave', { ticket })
        return null
}
export const secret = async (name: string): Promise<string> => {
        const data = new TextEncoder().encode(`shogi-room:${name}`)
        const hash = await crypto.subtle.digest('SHA-256', data)
        return `m-${[...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')}`
}
