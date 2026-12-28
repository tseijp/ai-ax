import { sim } from '../line.ts'

const t = sim({ title: '開けない room と接続できない server へ、画面が無制限に reconnect しない' })
const tab = t.node('tab', 'browser')
const HOUR = 3600
// @NOTE 計測するのは、次の 1 時間に画面が server を呼んだ回数 (websocket と、切断後の問い合わせを 1 回ずつ)
const dialed = async () => {
        const from = (await tab.dump()).calls.length
        await t.lapse(HOUR)
        return (await tab.dump()).calls.length - from
}
const joined = async () => (await tab.dump()).joins.length

await tab.boot()
await tab.feed({ form: 'open', input: { server: 'broken', room: 'demo' } })
await t.lapse(HOUR)
const seen = await dialed()
t.check('expect', seen > 0 && seen <= 122, '開けない room への reconnect は、visible な画面で 1 時間に 61 回まで', seen)
await tab.feed({ form: 'see', input: { state: 'hidden' } })
await t.lapse(HOUR)
const hidden = await dialed()
t.check('expect', hidden <= 4, '開けない room への reconnect は、hidden な画面で 1 時間に 2 回まで', hidden)
await tab.feed({ form: 'far', input: { server: 'well' } })
await tab.feed({ form: 'see', input: { state: 'visible' } })
await t.lapse(1)
t.check('expect', (await joined()) === 1, 'server の復旧後に画面が visible に戻ると、1 秒以内に reconnect する', await joined())
await tab.feed({ form: 'far', input: { server: 'blink' } })
await t.lapse(1)
t.check('expect', (await joined()) === 2, '接続していた画面は、1 度切断しても 1 秒以内に reconnect する', await joined())
await tab.feed({ form: 'far', input: { server: 'denied' } })
await t.lapse(120)
const shut = await dialed()
t.check('expect', shut === 0, 'open を拒否された file へは、その後 1 度も reconnect しない', shut)
await tab.kill()

export default await t.done()
