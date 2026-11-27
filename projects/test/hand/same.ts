import { sim } from '../sim.ts'

const t = sim({ title: '同じ値を書き直した後の保存は PUT しない' })
const node = t.node('do1', 'do')

await node.boot()
await node.feed({ form: 'meta', input: { key: 'state', value: '{"bar":true}' } })
await node.flush()
await node.feed({ form: 'meta', input: { key: 'state', value: '{"bar":true}' } })
await node.flush()
await node.feed({ form: 'import', input: { page: 'p', names: ['a', 'b'], rows: [['1', '2']] } })
await node.flush()
await node.feed({ form: 'col.name', input: { page: 'p', col: 'a', name: 'a' } })
await node.flush()
await node.feed({ form: 'style', input: { id: 'u', page: 'p', row: 0, col: 'a', name: 'width', value: '9' } })
await node.flush()
await node.feed({ form: 'style', input: { id: 'u', page: 'p', row: 0, col: 'a', name: 'width', value: '9' } })
await node.flush()
await node.feed({ form: 'cell', input: { id: 'u', page: 'p', row: 1, col: 'a', text: '1', marks: [] } })
await node.flush()
await node.audit()

export default await t.done()
