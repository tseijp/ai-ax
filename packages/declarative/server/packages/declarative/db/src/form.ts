import { TREE } from '@ai-ax/share'
import { r2Inbox } from './inbox.ts'

const _CLOSED = ['hidden', 'created', 'updated', 'image']

const _MAX_SENT = 65536

const _MAX_TEXT = 8192

interface Spec {
        page: string
        home: string
        cols: string[][]
        tree: Record<string, any>
}

const _isText = (value: any) => value === null || (typeof value === 'string' && value.length <= _MAX_TEXT)

const _isSent = ({ page, cols }: Spec, sent: any) => {
        const open = cols.filter(([, kind]) => !_CLOSED.includes(kind)).map(([name]) => name)
        const isShaped = sent?.page === page && Array.isArray(sent.names) && sent.names.length > 0 && Array.isArray(sent.rows) && sent.rows.length === 1 && Array.isArray(sent.rows[0])
        return isShaped && new Set(sent.names).size === sent.names.length && sent.names.every((name: any) => open.includes(name)) && sent.rows[0].length === sent.names.length && sent.rows[0].every(_isText)
}

// @NOTE 送信者が申告した length を信頼せず、上限を超えた時点で受信を中止する
const _textOf = async (body: any): Promise<string> => {
        const decoder = new TextDecoder()
        let [text, size] = ['', 0]
        for await (const part of body ?? []) {
                size += part.byteLength
                if (size > _MAX_SENT) return ''
                text += decoder.decode(part, { stream: true })
        }
        return text + decoder.decode()
}

const _treeOf = (doc: any, page: string) => Object.fromEntries([...doc.getMap(TREE).entries()].filter(([name]) => name === `pages/${page}` || name.startsWith(`pages/${page}/`)))

// @MEMO 公開中の page は、公開した列名から現在の列名への対応表を form に持つ。rename と削除の時は layout の compiler が書き換える
const _nowOf = (doc: any) => {
        const page = [...doc.getMap(TREE).entries()].find(([name, item]) => name.startsWith('pages/') && item?.form)?.[1]
        return { page: page?.id ?? '', cols: page?.form ?? {} }
}

export const r2Form = (bucket: any, key: string) => {
        const _read = (): Promise<Spec | null> => bucket.get(key).then((found: any) => (found ? found.json() : null))
        return {
                async read() {
                        const _spec = await _read()
                        if (!_spec?.home) return null
                        const { home: _home, ..._shown } = _spec
                        return { home: _home, shown: _shown, images: Object.values(_shown.tree).flatMap((item) => [item?.src, item?.bg]) }
                },
                async send(body: any) {
                        const _spec = await _read()
                        const _sent = await new Response(await _textOf(body)).json().catch(() => null)
                        if (!_spec?.home || !_isSent(_spec, _sent)) return false
                        await r2Inbox(bucket, _spec.home).put({ page: _sent.page, names: _sent.names, rows: _sent.rows })
                        return true
                },
                async open({ page, cols, home, doc }: { page: string; cols: string[][]; home: string; doc: any }) {
                        const _tree = _treeOf(doc, page)
                        if (_tree[`pages/${page}`]?.trashed) return Promise.reject(new Error('the page is in the trash'))
                        const _placed = Object.values(_tree).map((item) => item?.col)
                        const _open = cols.filter(([name]) => _placed.includes(name))
                        await bucket.put(key, JSON.stringify({ page, home, cols: _open, tree: _tree }), { httpMetadata: { contentType: 'application/json' } })
                        return Object.fromEntries(_open.map(([name]) => [name, name]))
                },
                close: () => bucket.delete(key).then(() => true),
                // @NOTE 公開の直後に room が crash すると、公開 flag だけが保存されずに失われる。R2 にある form を正として flag を同期し、対応する page が無い form と、page がゴミ箱にある form は閉じる
                async look(doc: any) {
                        const [_spec, _now] = [await _read(), _nowOf(doc)]
                        const _head = doc.getMap(TREE).get(`pages/${_now.page || _spec?.page}`)
                        const _isKept = !!_spec?.home && !!_head && !_head.trashed
                        if (_spec?.home && !_isKept) await bucket.delete(key)
                        if (!_isKept) return { isOpen: false, page: _now.page, names: null }
                        return _now.page ? { isOpen: true, page: '', names: null } : { isOpen: true, page: _spec!.page, names: Object.fromEntries(_spec!.cols.map(([name]) => [name, name])) }
                },
                async merge({ db, home, doc }: { db: (op: any) => Promise<any>; home: string; doc: any }) {
                        const _spec = await _read()
                        const [_was, _now] = [{ page: _spec?.page ?? '', names: (_spec?.cols ?? []).map(([name]) => name) }, _nowOf(doc)]
                        return { count: await r2Inbox(bucket, home).merge({ db, was: _was, now: _now }), page: _now.page, into: _now.page || _was.page }
                },
        }
}
