import * as Y from 'yjs'
import { worldOf } from './sim.ts'

export const RULES: Record<string, string> = {
        calm: '接続できない server への reconnect の間隔は backoff し、visible な画面は 1 時間に 61 回まで、hidden な画面は 1 時間に 2 回まで',
        quick: '接続していた画面は、1 度切断しても 1 秒以内に reconnect する',
        back: 'server が復旧すると、画面が visible に戻るか network が online に戻った時は 1 秒以内に、何も起きなくても visible な画面は 61 秒以内に、hidden な画面は 1 時間以内に reconnect する',
        shut: 'open を拒否された file へは、その後 1 度も reconnect しない',
}

const [SECOND, HOUR, PARTS] = [1000, 3600000, 100]

const [BAD, WELL, END] = [HOUR, HOUR * 13, HOUR * 15]

const CASES = ['well', 'down', 'broken', 'crash', 'denied'].flatMap((first) => ['down', 'broken', 'crash', 'denied', 'blink'].flatMap((then) => ['seen', 'hidden', 'left'].flatMap((tab) => ['none', 'online', 'visible'].map((turn) => [first, then, tab, turn]))))

const plain = JSON.stringify

// @NOTE node は実装の client() を開いた 1 つの tab。browser の API と network の先の server は framework の mock で、form がその状態を変更する
const createTab = (tab: any) => {
        let ai: any = null
        return {
                async open({ server, room }: any) {
                        tab.far(server)
                        const { client } = await import('ai-ax/client')
                        const doc = new Y.Doc()
                        ai = client({ open: () => ({ data: () => doc }) }, { room, synced: () => {}, refused: () => {}, cut: () => {} })
                },
                far: ({ server }: any) => tab.far(server),
                see: ({ state }: any) => tab.see(state),
                online: tab.online,
                dump: () => ({ calls: tab.calls, joins: tab.joins }),
                kill: async () => (await import('ai-ax/client')).leave(ai),
        }
}

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        const t = start(title, { browser: () => createTab(t.browser()) })
        const check = (axis: string, isKept: boolean, seen: any) => t.check(axis, isKept, undefined, seen)
        let region: any = null
        const judged = async (one: string[], at: number) => {
                const [[first, then, tab, turn], node, from] = [one, t.node(`tab${at}`, 'browser'), t.now()]
                const until = (end: number) => t.lapse((from + end - t.now()) / 1000)
                await node.boot()
                await node.feed({ form: 'open', input: { server: first, room: one.join('-') } })
                await until(BAD)
                if (tab === 'hidden') await node.feed({ form: 'see', input: { state: 'hidden' } })
                await node.feed({ form: 'far', input: { server: then } })
                await until(BAD + HOUR)
                if (tab === 'left') await node.feed({ form: 'see', input: { state: 'hidden' } })
                await until(WELL)
                if (then !== 'denied') await node.feed({ form: 'far', input: { server: 'well' } })
                if (turn === 'online') await node.feed({ form: 'online', input: {} })
                if (turn === 'visible') await node.feed({ form: 'see', input: { state: 'visible' } })
                await until(END)
                const { calls, joins }: Record<string, number[]> = await node.dump()
                await node.kill()
                t.note(`case ${plain(one)}`)
                const [isTurned, isHidden] = [turn === 'online' || (turn === 'visible' && tab !== 'seen'), tab !== 'seen']
                const within = (from: number, to: number) => calls.filter((at) => at >= from && at < to).length
                const joined = (from: number) => (joins.find((at) => at >= from) ?? Infinity) - from
                if (first === 'denied') return check('shut', within(SECOND, END) === 0, within(SECOND, END))
                if (then === 'denied') check('shut', within(BAD + SECOND * 120, END) === 0, within(BAD + SECOND * 120, END))
                const hours = Array.from({ length: 11 }, (_, at) => within(BAD + HOUR * (at + 1), BAD + HOUR * (at + 2))).slice(tab === 'left' ? 1 : 0)
                if (then !== 'denied') check('calm', Math.max(...hours) <= (isHidden ? 4 : 122), hours)
                if (then === 'blink' && first === 'well') check('quick', joined(BAD) < SECOND, joined(BAD))
                if (then === 'denied' || then === 'blink') return
                check('back', joined(WELL) < (isTurned ? SECOND : isHidden ? HOUR + SECOND : SECOND * 61), joined(WELL))
        }
        t.tame()
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        const mine = CASES.filter((_, at) => (at * 7919) % PARTS === seed % PARTS)
                        for (const [at, one] of mine.entries()) await judged(one, at)
                },
                done: () => t.done(region),
        }
}
