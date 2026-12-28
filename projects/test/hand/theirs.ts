import { sim } from '../door.ts'

const t = sim({ title: 'endpoint は、login した本人の room にだけ通し、client の申告値を room へ渡さない' })
const [ann, forger, gone, nobody] = ['ann', 'other', 'gone', 'none'].map((who) => t.node(who, 'browser'))
const THEIRS = ['/parties/v1/y', '/parties/v1/bob', '/parties/v1/bob.1', '/parties/v1/x%2F..%2Fy', '/parties/v1/..%2Fbob%2Fy', '/parties/v1/x?_pk=1&room=bob.1']
const MINE = ['ann', 'ann.1', 'ann.2']
// @NOTE response は、room に到達した request (asked) と、login が必要な page へ通過した path (passed)
const knocked = async (node: typeof ann, path: string, lie = 'plain') => (await node.feed({ form: 'websocket', input: { bearer: 'none', path, lie, turns: 0 } })).ok.env

for (const node of [ann, forger, gone, nobody]) await node.boot()
const opened = await knocked(ann, '/parties/v1/x')
t.check('expect', opened.asked.length === 1 && opened.asked[0][0] === 'ann.1', '本人の file は、本人なら開く', opened.asked)
const lied = await knocked(ann, '/parties/v1/x', 'lying')
t.check('expect', lied.asked.length === 1 && lied.asked.every(([name, room, props, trust]: any[]) => name === 'ann.1' && [null, name].includes(room) && props === null && trust !== 'mine'), 'client が header に書いた room の名前と内部用の key は、room へ渡されない', lied.asked)
for (const path of THEIRS) {
        const { asked } = await knocked(ann, path, 'lying')
        t.check('expect', asked.every(([name]: string[]) => MINE.includes(decodeURIComponent(name))), '他人の file の名前を path と header に書いても、到達する room は本人の room だけ', asked)
}
for (const node of [forger, gone, nobody]) {
        const { asked } = await knocked(node, '/parties/v1/x')
        t.check('expect', asked.length === 0, 'login が無い人、偽造した署名の人、削除済みの user は、どの room にも到達しない', asked)
}
const [inner, open] = [await knocked(nobody, '/api/in'), await knocked(nobody, '/f/a')]
t.check('expect', inner.passed.length === 0 && open.passed.join() === '/f/a', 'login が無ければ、公開 page 以外は開かない', [inner.passed, open.passed])

export default await t.done()
