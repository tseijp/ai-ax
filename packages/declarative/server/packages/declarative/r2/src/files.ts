import { HIDDEN, PUBLIC, TRASH } from '@ai-ax/share'
import type { Files, Meta, Obj } from '@ai-ax/server-r2-executor'

const _MOST = 1000

const _isUnder = (path: string, head: string) => path === head || path === `${head}/` || path.startsWith(`${head}/`)

const _custom = ({ kind, site }: Meta) => Object.fromEntries(Object.entries({ kind, site }).filter(([, value]) => value))

export const r2Files = (bucket: any, root: string): Files => {
        const _key = (path: string) => `${root}/${path}`
        const _obj = (found: any): Obj => ({ path: found.key.slice(root.length + 1), size: found.size, date: found.uploaded.toISOString(), kind: found.customMetadata?.kind, site: found.customMetadata?.site, etag: found.etag })
        const _held = async (prefix: string, cursor?: string): Promise<any[]> => {
                const _found = await bucket.list({ prefix, include: ['customMetadata'], cursor })
                return _found.truncated ? [..._found.objects, ...(await _held(prefix, _found.cursor))] : _found.objects
        }
        const _page = async (prefix: string): Promise<Obj[]> => (await _held(_key(prefix))).map(_obj)
        const _under = async (path: string) => (await _page(path)).filter((found) => _isUnder(found.path, path))
        const _copy = async (from: string, to: string) => {
                const _found = await bucket.get(_key(from))
                return _found && _obj(await bucket.put(_key(to), _found.body, { httpMetadata: _found.httpMetadata, customMetadata: _found.customMetadata }))
        }
        // @MEMO ゴミ箱の中の file は site を持っていても公開できない
        const _holds = async (site: string) => (await _page('')).some((found) => found.site === site && !_isUnder(found.path, TRASH))
        const _wipe = async (keys: string[]) => {
                for (let at = 0; at < keys.length; at += _MOST) await bucket.delete(keys.slice(at, at + _MOST))
        }
        return {
                list: _page,
                head: async (path) => bucket.head(_key(path)).then((found: any) => (found ? _obj(found) : null)),
                holds: _holds,
                async get(path, headers) {
                        const _whole = () => bucket.get(_key(path))
                        const _got = await (headers ? bucket.get(_key(path), { range: headers, onlyIf: headers }).catch(_whole) : _whole())
                        return _got && { body: _got.body, type: _got.httpMetadata?.contentType ?? '', size: _got.size, etag: _got.etag, site: _got.customMetadata?.site, range: headers?.has('range') ? _got.range : undefined }
                },
                put: async (path, body, meta) => _obj(await bucket.put(_key(path), body, { httpMetadata: meta.type ? { contentType: meta.type } : undefined, customMetadata: _custom(meta) })),
                copy: _copy,
                async move(from, to) {
                        const _got = await _under(from)
                        for (const { path } of _got) await _copy(path, to + path.slice(from.length)).then(() => bucket.delete(_key(path)))
                        return _got.length
                },
                async drop(path) {
                        const _got = await _under(path)
                        await _wipe(_got.map((object) => _key(object.path)))
                        return _got.length
                },
                // @MEMO published object を write した後に呼ぶ。write の間に file がゴミ箱へ移っていたら、published object を削除して reject する
                async seal(site) {
                        const _isHeld = await _holds(site)
                        if (!_isHeld) await _wipe((await _held(`${PUBLIC}/${site}/`)).map(({ key }) => key))
                        return _isHeld || Promise.reject(new Error('the file is deleted'))
                },
                // @MEMO ゴミ箱へ移す file の公開側だけを削除する。内容は残るので、戻した後に再度公開できる。site は R2 の metadata から read する
                async shut(path) {
                        const _open = await Promise.all((await _under(path)).flatMap(({ site }) => (site ? _held(`${PUBLIC}/${site}/`) : [])))
                        await _wipe(_open.flat().map(({ key }) => key))
                        return _open.flat().length
                },
                // @MEMO tree の site は client が write できるので信頼しない。R2 の metadata にある site の内容と公開側だけを削除する。移動が途中で失敗すると同じ site の file が 2 つ残るので、他の file が参照している site の内容は削除しない
                async erase(path) {
                        const _all = await _page('')
                        const [_got, _rest] = [true, false].map((isGone) => _all.filter((found) => _isUnder(found.path, path) === isGone))
                        const _sites = new Set(_got.map(({ site }) => site).filter((site) => site && _rest.every((found) => found.site !== site)))
                        const _homes = [..._sites].flatMap((site) => [_key(`${HIDDEN}/${site}/`), `${PUBLIC}/${site}/`])
                        const _kept = (await Promise.all(_homes.map((home) => _held(home)))).flat()
                        await _wipe([..._kept.map(({ key }) => key), ..._got.map((object) => _key(object.path))])
                        return _got.length
                },
        }
}
