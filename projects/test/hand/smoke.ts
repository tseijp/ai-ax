import { sim } from '../sim.ts'

const t = sim({ title: '起動、書き込み、保存、再起動' })
const do1 = t.node('do1', 'do')

await do1.boot()
await do1.feed({ form: 'page.add', input: { page: 'p' } })
await do1.feed({ form: 'row.add', input: { page: 'p' } })
await do1.flush()
await do1.kill()
await do1.boot()
await do1.audit()

export default await t.done()
