import { PUBLIC, TREE } from '@ai-ax/share'
import { r2Assets } from './assets.ts'
import { r2Files } from './files.ts'
import { serve } from './serve.ts'

const _HEAD = 'links/'

const _HOME = 'home'

const _JSON = 'application/json'

const _ASSET = /[0-9a-f]{64}/g

interface Part {
        name: string
        size: number
        images: string[]
}

interface Spec {
        home: string
        at: string
        body: string
        parts: Part[]
}

const _bytes = (text: string) => new TextEncoder().encode(text)

const _livesOf = (doc: any): string[] => [...doc.getMap(TREE).entries()].filter(([key, item]) => key === `pages/${item?.id}` && !item.trashed).map(([, item]) => item.id)

// @MEMO 公開した page の flag は tree の links/<現在の名前> に公開した名前で持ち、links/ に公開の番号を持つ。rename と削除は、REFS の copies として layout の compiler が追跡する
const _marksOf = (at: string, names: string[]) => JSON.stringify({ [_HEAD]: at, ...Object.fromEntries(names.map((name) => [`${_HEAD}${name}`, name])) })

// @NOTE published object は、公開してよい値だけを並べた 1 つの JSON 配列。先頭が site の設定、その後が page ごとの部分で、各部分の size を home に記録する。page を非公開にする時は、再生成せずに byte offset で切り取る
export const r2Site = (bucket: any, site: string) => {
        const _root = `${PUBLIC}/${site}`
        const _files = r2Files(bucket, _root)
        const _read = async (): Promise<{ spec: Spec; etag: string } | null> => {
                const _found = await _files.get(_HOME)
                return _found && { spec: await new Response(_found.body).json(), etag: _found.etag }
        }
        const _sweep = async (kept: string[]) => bucket.delete((await _files.list('')).filter(({ path }) => !kept.includes(path)).map(({ path }) => `${_root}/${path}`))
        // @NOTE 本体を別の key で write してから home を差し替えるので、途中で crash しても、見えるのは古い published object か新しい published object のどちらか。etag を渡した時は、その間に published object が削除されていたら再生成しない
        const _write = async (spec: Omit<Spec, 'body'>, texts: Uint8Array[], etag?: string) => {
                const _body = crypto.randomUUID()
                await _files.put(_body, new Blob(texts as any), { type: _JSON })
                const _isDone = await bucket.put(`${_root}/${_HOME}`, JSON.stringify({ ...spec, body: _body }), etag ? { onlyIf: new Headers({ 'if-match': `"${etag}"` }) } : {})
                await (_isDone ? _sweep([_HOME, _body]) : bucket.delete(`${_root}/${_body}`))
        }
        const _shown = async (image: string, given: Headers) => {
                const _spec = (await _read())?.spec
                const _isShown = !!_spec && (image === '' || _spec.parts.some(({ images }) => images.includes(image)))
                if (!_isShown) return null
                return image ? r2Assets(bucket, _spec.home).serve(image, given, 'public') : serve(_files, _spec.body, given, 'no-cache')
        }
        return {
                isOpen: async () => site !== '' && !!(await _files.head(_HOME)),
                async open({ home, doc, sheets }: { home: string; doc: any; sheets: Record<string, string[]> }) {
                        const [_at, _names, _all] = [crypto.randomUUID(), _livesOf(doc), [...doc.getMap(TREE).entries()] as [string, any][]]
                        const _laid = (isOwn: (key: string) => boolean) => JSON.stringify(Object.fromEntries(_all.filter(([key]) => isOwn(key))))
                        const _pages = _names.map((name) => [_laid((key) => key === `pages/${name}` || key.startsWith(`pages/${name}/`)), ...(sheets[name] ?? [])].map((text) => `,${text}`).join(''))
                        const _texts = [`[${_laid((key) => key.startsWith('site/'))}`, ..._pages]
                        const _made = _texts.map(_bytes)
                        await _write({ home, at: _at, parts: _made.map(({ length: size }, nth) => ({ name: ['', ..._names][nth], size, images: [...new Set(_texts[nth].match(_ASSET) ?? [])] })) }, [..._made, _bytes(']')])
                        return _marksOf(_at, _names)
                },
                close: () => _sweep([]).then(() => true),
                // @NOTE 公開した page が削除されたかゴミ箱へ移ったら、その page の部分だけを published object から削除する。戻しても、再度公開するまで非公開のまま。公開 flag が保存される前に room が crash していたら、同じ名前の page へ flag を設定し直す
                async look(doc: any) {
                        const [_found, _tree] = [await _read(), doc.getMap(TREE)]
                        if (!_found) return { isOpen: false, links: null }
                        const { body: _body, ..._spec } = _found.spec
                        const _isLost = _tree.get(_HEAD) !== _spec.at
                        const _open = ['', ..._livesOf(doc).map((name) => (_isLost ? name : _tree.get(`${_HEAD}${name}`)))]
                        const _left = _spec.parts.filter(({ name }) => _open.includes(name))
                        const _old = _left.length < _spec.parts.length && (await _files.get(_body))
                        if (_old) {
                                const _all = new Uint8Array(await new Response(_old.body).arrayBuffer())
                                const _from = (nth: number) => _spec.parts.slice(0, nth).reduce((sum, { size }) => sum + size, 0)
                                const _texts = _spec.parts.flatMap((part, nth) => (_left.includes(part) ? [_all.subarray(_from(nth), _from(nth + 1))] : []))
                                await _write({ ..._spec, parts: _left }, [..._texts, _bytes(']')], _found.etag)
                        }
                        return { isOpen: true, links: _isLost ? _marksOf(_spec.at, _left.map(({ name }) => name).filter(Boolean)) : null }
                },
                // @NOTE home を read した直後に本体が差し替わることがあるので、本体が無ければ 1 度だけ read し直す
                async serve(image: string, given: Headers) {
                        const _first = await _shown(image, given)
                        const _sent = _first?.status === 404 ? await _shown(image, given) : _first
                        return _sent ?? Response.json(null, { status: 404 })
                },
        }
}
