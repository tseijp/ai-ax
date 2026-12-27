import { sim } from '../line.ts'

const t = sim({ title: '開けない部屋とつながらない server を、画面が呼び続けない' })
const tab = t.node('tab', 'browser')
const HOUR = 3600
// @NOTE 数えるのは、次の 1 時間に画面が server を呼んだ回数 (websocket と、切れた後の問い合わせを 1 回ずつ)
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
t.check('expect', seen > 0 && seen <= 122, '開けない部屋を、見ている画面は 1 時間に 61 回までしか呼ばない', seen)
await tab.feed({ form: 'see', input: { state: 'hidden' } })
await t.lapse(HOUR)
const hidden = await dialed()
t.check('expect', hidden <= 4, '開けない部屋を、見ていない画面は 1 時間に 2 回までしか呼ばない', hidden)
await tab.feed({ form: 'far', input: { server: 'well' } })
await tab.feed({ form: 'see', input: { state: 'visible' } })
await t.lapse(1)
t.check('expect', (await joined()) === 1, 'server が直ってから画面に戻ると、1 秒以内につながる', await joined())
await tab.feed({ form: 'far', input: { server: 'blink' } })
await t.lapse(1)
t.check('expect', (await joined()) === 2, 'つながっていた画面は、1 度切れても 1 秒以内に戻る', await joined())
await tab.feed({ form: 'far', input: { server: 'denied' } })
await t.lapse(120)
const shut = await dialed()
t.check('expect', shut === 0, '開けないと断られた file は、その後 1 度も呼ばない', shut)
await tab.kill()

export default await t.done()
