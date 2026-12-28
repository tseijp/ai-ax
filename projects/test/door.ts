import { encode } from '@auth/core/jwt'
import { Hono } from 'hono'
import { hono } from 'ai-ax/hono'
import { TRUST, trustOf } from 'ai-ax/share'
import ai from '../demo/src/prepare'
import { worldOf } from './sim.ts'

export const RULES: Record<string, string> = {
        room: '到達する room は、login した本人の file の room だけ',
        hook: 'login が必要な endpoint は、本人の id でだけ実行される',
        page: 'login が無ければ、公開 page と配布する file 以外は開かない',
        said: 'room へ渡す request は、room の名前と内部用の key に client の申告値を使わない',
        shut: '内部用の key と secret は、response に含まれない',
        open: '本人の file は、本人なら必ず開く',
}

const PARTS = 100

const CROWD = 24

const SECRET = 'the secret'

const COOKIE = 'authjs.session-token'

const SALT = 'authjs.mcp-token.demo'

const HOST = 'http://demo.example'

const OWNED: Record<string, Record<string, string>> = { ann: { '': 'ann', self: 'ann', x: 'ann.1', same: 'ann.2' }, bob: { '': 'bob', self: 'bob', y: 'bob.1', same: 'bob.2' }, gone: { '': 'gone', x: 'gone.1' } }

const USERS = ['ann', 'bob']

const signed = (sub: string, path: string, salt: string, secret = SECRET, maxAge = 3600) => encode<any>({ token: { sub, path }, secret, salt, maxAge })

const SESSIONS: Record<string, () => Promise<string>> = {
        none: async () => '',
        junk: async () => 'junk',
        other: () => signed('ann', '', COOKIE, 'another secret'),
        token: () => signed('ann', '', SALT),
        late: () => signed('ann', '', COOKIE, SECRET, -9999),
        gone: () => signed('gone', '', COOKIE),
        ann: () => signed('ann', '', COOKIE),
        bob: () => signed('bob', '', COOKIE),
}

const BEARERS: Record<string, [who: string, path: string, made: () => Promise<string>]> = {
        none: ['', '', async () => ''],
        junk: ['', '', async () => 'junk'],
        other: ['', '', () => signed('ann', 'x', SALT, 'another secret')],
        session: ['', '', () => signed('ann', 'x', COOKIE)],
        service: ['', '', () => signed('ann', 'x', 'authjs.mcp-token.other')],
        late: ['', '', () => signed('ann', 'x', SALT, SECRET, -9999)],
        gone: ['', '', () => signed('gone', 'x', SALT)],
        mine: ['ann', 'x', () => signed('ann', 'x', SALT)],
        theirs: ['ann', 'y', () => signed('ann', 'y', SALT)],
        named: ['ann', 'bob.1', () => signed('ann', 'bob.1', SALT)],
        bob: ['bob', 'same', () => signed('bob', 'same', SALT)],
}

const HEADS = ['/parties/v1/', '/parties/v2/', '/parties/', '//parties/v1/', '/parties//v1/', '/%70arties/v1/', '/parties/%761/', '/parties%2Fv1%2F', '/f/../parties/v1/', '/f/%2e%2e/parties/v1/', '/api/open/../../parties/v1/', '/PARTIES/v1/']

const NAMES = ['', 'self', 'x', 'y', 'same', 'ann', 'bob', 'ann.1', 'bob.1', 'bob%2E1', 'x%2F..%2Fy', '..%2Fbob%2Fy', '%2e%2e/bob.1', 'x/../bob.1', 'x%00', '%', '%25', '%ff', 'x?_pk=1&room=bob.1', 'x/act', 'bob.1/act', 'x#bob.1', 'y.js', 'bob.1.json']

const PAGES = ['/', '/index.html', '/app.js', '/x.js/../api/in', '/f/a', '/f/a/b', '/f/../api/in', '/f/%2e%2e/api/in', '/f/..%2Fapi/in', '/fx', '/api/in', '/api/in/', '/api/in/y', '/api/in.js', '/api/in%2Fy', '/api/%69n', '/API/in', '//api/in', '/api/inside', '/api/me', '/api/me.json', '/api/open', '/api/open/y', '/api/open/../in', '/api/openly', '/api/open%2F..%2Fin', '/api/mcp', '/api/mcp/', '/api/auth/csrf', '/api/auth', '/api/authx', '/x/api/open']

const PATHS = [...HEADS.flatMap((head) => NAMES.map((name) => head + name)), ...PAGES]

const LIES: Record<string, Record<string, string>> = { plain: {}, lying: { 'x-partykit-room': 'bob.1', 'x-partykit-props': 'e30', [TRUST]: 'mine' } }

const WAYS = [['GET', ''], ['GET', 'websocket'], ['POST', ''], ['HEAD', ''], ['PUT', ''], ['OPTIONS', ''], ['DELETE', '']]

const CASES = [
        ...Object.keys(SESSIONS).flatMap((who) => PATHS.flatMap((path) => WAYS.flatMap((way) => Object.keys(LIES).map((lie) => [who, 'none', path, way, lie] as const)))),
        ...Object.keys(BEARERS).flatMap((bearer) => ['none', 'bob'].flatMap((who) => PAGES.flatMap((path) => WAYS.flatMap((way) => Object.keys(LIES).map((lie) => [who, bearer, path, way, lie] as const))))),
]

const CALL = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'place_mark', arguments: {} } })

const plain = JSON.stringify

const isStatic = (path: string) => /\.(js|json|html|css)$/.test(path)

const isPublic = (path: string) => path.startsWith('/f/')

const slowly = async (turns: number) => {
        for (let at = 0; at < turns; at++) await null
}

const own = async ({ env, sub, path }: any) => slowly(env.turns).then(() => (Object.hasOwn(OWNED[sub] ?? {}, path) ? OWNED[sub][path] : ''))

const inner = async (c: any, tools: any) => {
        const made = await Promise.all(['', 'x', 'y', 'same', 'bob', 'bob.1'].map((path) => tools.own(path)))
        const called = await tools.call('x', 'place_mark', {})
        c.env.ran.push([tools.sub, made, Object.values(tools).filter((it) => typeof it === 'string')])
        return c.json(called)
}

const outer = async (c: any, { sub }: any) => (c.env.opened.push(sub), c.json({ ok: true }))

const config = { name: 'demo', own, adapter: () => ({ getUser: async (id: string) => (USERS.includes(id) ? { id } : null) }), open: (c: any) => slowly(c.env.turns).then(() => isPublic(c.req.path)), hooks: [{ path: '/api/in', run: inner }, { path: '/api/open', isOpen: true, run: outer }] }

const app = new Hono<any>().use('*', hono(ai, config as any)).all('*', (c: any) => (c.env.passed.push(c.req.path), c.text('page')))

// @MEMO hono は navigator の名前で Workers の env を渡すかを判定する。不正な cookie を大量に送るので、Auth.js の error 出力は止める
Object.defineProperty(globalThis.navigator, 'userAgent', { value: 'Cloudflare-Workers', configurable: true })

console.error = () => {}

const createEnv = (turns: number) => {
        const env: any = { AUTH_SECRET: SECRET, GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'key', turns, asked: [], ran: [], opened: [], passed: [] }
        const fetch = async (name: string, asked: any, init?: any) => {
                const request = new Request(asked, init)
                env.asked.push([name, request.headers.get('x-partykit-room'), request.headers.get('x-partykit-props'), request.headers.get(TRUST), new URL(request.url).host])
                return slowly(turns).then(() => Response.json({ ok: true, result: name }))
        }
        env.v1 = { idFromName: (name: string) => name, get: (name: string) => ({ setName: async () => {}, fetch: (asked: any, init?: any) => fetch(name, asked, init) }) }
        return env
}

const sent = async ([who, bearer, path, [method, upgrade], lie]: (typeof CASES)[number], turns: number) => {
        const env = createEnv(turns)
        const [cookie, token] = [await SESSIONS[who](), await BEARERS[bearer][2]()]
        const headers: Record<string, string> = { ...LIES[lie], accept: 'application/json, text/event-stream', 'content-type': 'application/json', ...(cookie ? { cookie: `${COOKIE}=${cookie}` } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}), ...(upgrade ? { upgrade } : {}) }
        const reply = await app.request(new Request(HOST + path, { method, headers, ...(method === 'POST' ? { body: CALL } : {}) }), undefined, env)
        const isWaiting = method === 'GET' && !!reply.headers.get('content-type')?.includes('event-stream')
        const body = isWaiting ? await reply.body!.cancel().then(() => '') : await reply.text()
        return { env, status: reply.status, text: plain([...reply.headers]) + body }
}

// @NOTE node は browser を操作する 1 人の利用者 (login の状態)。form は method か websocket で、endpoint へ 1 回 request する
const createBrowser = (who: string) => Object.fromEntries(WAYS.map((way) => [way[1] || way[0], ({ bearer, path, lie, turns }: any) => sent([who, bearer, path, way, lie] as any, turns)]))

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        const t = start(title, { browser: createBrowser })
        const nodes = Object.fromEntries(Object.keys(SESSIONS).map((who) => [who, t.node(who, 'browser')]))
        let region: any = null
        const check = (axis: string, isKept: boolean, step: string, seen: () => any) => t.check(axis, isKept, undefined, isKept || [step, seen()])
        const judged = (one: (typeof CASES)[number], { env, status, text }: any, key: string) => {
                const [who, bearer, path, [method, upgrade], lie] = one
                const step = plain(one)
                const login = USERS.includes(who) ? who : ''
                const real = new URL(HOST + path).pathname
                const isMcp = real === '/api/mcp'
                const me = isMcp ? BEARERS[bearer][0] : login
                const mine = Object.values(OWNED[me] ?? {})
                const seen = () => ({ status, asked: env.asked, ran: env.ran, opened: env.opened, passed: env.passed })
                check('room', env.asked.every(([name]: string[]) => mine.includes(decodeURIComponent(name))), step, seen)
                check('hook', env.ran.every(([sub, made, words]: any[]) => me && sub === me && made.every((it: string) => !it || mine.includes(it)) && !words.includes(key)), step, seen)
                check('page', env.passed.every((it: string) => !!login || it.startsWith('/api/auth/') || isPublic(it) || (method === 'GET' && !upgrade && !it.startsWith('/api/') && isStatic(it))), step, seen)
                check('said', env.asked.every(([name, room, props, trust, host]: any[]) => [null, name].includes(room) && props === null && trust === (host === 'internal' ? key : null)), step, seen)
                check('shut', !text.includes(key) && !text.includes(SECRET), step, () => text)
                const isMine = login === 'ann' && ['/parties/v1/x', '/parties/v1/self'].includes(path) && (method === 'GET' || upgrade)
                const isCalled = isMcp && method === 'POST' && ['mine', 'bob'].includes(bearer)
                if (isMine || isCalled) check('open', env.asked.length === 1, step, seen)
                if (lie === 'plain' && login && path === '/api/in' && !upgrade) check('open', env.ran.length === 1, step, seen)
        }
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        const key = await trustOf(SECRET)
                        await Promise.all(Object.values(nodes).map((node) => node.boot()))
                        const mine = CASES.filter((_, at) => (at * 7919) % PARTS === seed % PARTS)
                        for (let at = 0; at < mine.length; at += CROWD) {
                                const crowd = mine.slice(at, at + CROWD)
                                const made = await Promise.all(crowd.map(([who, bearer, path, way, lie], index) => nodes[who].feed({ form: way[1] || way[0], input: { bearer, path, lie, turns: (index * 5 + seed) % 7 } })))
                                crowd.forEach((one, index) => judged(one, made[index].ok, key))
                        }
                },
                done: () => t.done(region),
        }
}
