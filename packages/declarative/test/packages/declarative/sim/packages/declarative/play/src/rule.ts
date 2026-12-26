import type { Facts, Json, Verdict } from './types.ts'

const _DATES = ['created', 'updated']

const _LAID = /^pages\/[^/]+$/

const _KEPT = /^(pages|site)\//

export const RULES: Record<string, string> = {
        done: '受け付けた入力の値は table か layout に有り、名前を変えた後と消した後の参照は付いていく',
        half: '断られた入力は、table と layout を変えない',
        known: '有る item を指した入力は、見つからないとは断られない',
        near: '開いている全ての client の tree が、server の tree と一致する',
        pair: 'layout の page と table は一対一になる',
        home: 'ホームページは、file に 1 つまで',
        copy: '行と列の写しは、table と一致する',
        refs: '参照は全て、有る page、行、列、item を指す',
        undo: '自分の編集を取り消すと、編集の前と一致する',
        redo: '取り消した編集をやり直すと、編集の後と一致する。取り消した後に編集し直したら、やり直しは何もしない',
        shelf: 'file の一覧は store の中身と一致し、pin は有る file を指す',
        both: '同じ文を 2 人が同時に打つと、両方の入力が残る (数値・日付・選択の列は後から書いた値になる)',
        two: '自分の編集を取り消しても相手の編集は残り、相手が編集した後でも自分の取り消しはやり直せる',
        open: '開いている行は、他の行の追加と削除や page の改名を取り消した後も、同じ行のまま',
        woken: 'server が眠っている間も開いていた画面の操作は、server を起こした物でも残る',
        back: '切れていた画面が戻っても、その間に変わった table と layout と file は元に戻らない',
        durable: '開き直した内容は、控えのある service では止まる直前の内容、ない service では最後に保存した内容かその後の内容と一致する',
        once: '変更の無い保存は、store に書かない',
        intact: 'database の検査は、ok を返す',
}

const _sorted = (value: any): any => {
        if (Array.isArray(value) || !value || typeof value !== 'object') return Array.isArray(value) ? value.map(_sorted) : value
        return Object.fromEntries(Object.keys(value).sort().map((key) => [key, _sorted(value[key])]))
}

export const plain = (value: any) => JSON.stringify(_sorted(value))

const _keys = (from: Record<string, any>, to: Record<string, any>) => [...new Set([...Object.keys(from), ...Object.keys(to)])].filter((key) => plain(from[key]) !== plain(to[key]))

const _gap = (from: Record<string, any>, to: Record<string, any>): Json => _keys(from, to).slice(0, 3).map((key) => [key, plain(from[key])?.slice(0, 160) ?? null, plain(to[key])?.slice(0, 160) ?? null])

export const coreOf = ({ tree, tables }: Facts): Record<string, any> => {
        const isDate = (page: string, col: string) => tables[page].looks.some(([, on, name, value]) => on === col && name === 'kind' && _DATES.includes(value))
        const looksOf = (page: string, row: Json) => tables[page].looks.filter(([on]) => on === row)
        const cells = Object.keys(tables).flatMap((page) => tables[page].rows.map((row): [string, any] => [`${page}/${row[0]}`, { ...Object.fromEntries(tables[page].cols.map((col, at) => [col, isDate(page, col) ? undefined : row[at + 1]])), '/': looksOf(page, row[0]) }]))
        const cols = Object.keys(tables).map((page): [string, any] => [page, [...tables[page].cols].sort()])
        const looks = Object.keys(tables).map((page): [string, any] => [`${page}/looks`, tables[page].looks.filter(([on]) => !tables[page].rows.some(([id]) => id === on))])
        const laid = Object.keys(tree).filter((key) => _KEPT.test(key)).map((key): [string, any] => [key, { ...tree[key], open: undefined }])
        return Object.fromEntries([...cols, ...cells, ...looks, ...laid])
}

export const seenOf = ({ tree }: Facts): Record<string, any> => Object.fromEntries(Object.entries(tree).filter(([key]) => !key.includes('/')))

const _TRASH = '.trash/'

export const shelfOf = ({ tree, texts }: Facts, isWhole = true): Record<string, any> => {
        const files = Object.entries(tree).filter(([key, it]) => key.startsWith('files/') && (isWhole || !it.trashed))
        const pins = (tree.pins ?? []).filter((id: string) => isWhole || !id.startsWith(_TRASH)).sort()
        const held = Object.keys(texts).filter((path) => isWhole || !path.startsWith(_TRASH)).map((path) => [`texts/${path}`, texts[path][0]])
        return Object.fromEntries([['pins', pins], ...held, ...files.map(([key, it]) => [key, { ...it, iso: undefined }])])
}

export const stocked = ({ tree, files }: Facts): Verdict => {
        const heads = files.filter((path) => !path.startsWith(_TRASH)).flatMap((path) => path.split('/').slice(0, -1).map((_, at, names) => names.slice(0, at + 1).join('/')))
        const rows = Object.keys(tree).filter((key) => key.startsWith('files/')).map((key) => key.slice(6))
        const bare = files.map((path) => path.replace(/\/$/, ''))
        const gaps = [bare.filter((path) => !rows.includes(path)), rows.filter((id) => !bare.includes(id) && !heads.includes(id)), (tree.pins ?? []).filter((id: string) => !rows.includes(id))]
        return ['shelf', gaps.flat().length === 0, gaps.map((it) => it.slice(0, 5))]
}

export const same = (axis: string, want: Record<string, any>, found: Record<string, any>): Verdict => [axis, plain(want) === plain(found), _gap(want, found)]

const _copied = ({ tree, tables }: Facts): Verdict[] => Object.keys(tables).filter((page) => tree[`cols/${page}`]).map((page) => {
        const { cols, rows } = tables[page]
        const held = Object.keys(tree).filter((key) => key.startsWith(`rows/${page}/`)).map((key) => tree[key]).sort((a, b) => a._id - b._id)
        const named = [...tree[`cols/${page}`]].map((it: any) => it[0]).sort()
        const want = { cols: [...cols].sort(), rows: rows.map((row) => row.slice(0, cols.length + 1)) }
        return same('copy', want, { cols: named, rows: held.map((row) => [row._id, ...cols.map((col) => row[col] ?? null)]) })
})

export const settled = (facts: Facts): Verdict[] => {
        const laid = Object.keys(facts.tree).filter((key) => _LAID.test(key)).map((key) => key.slice(6)).sort()
        const names = Object.keys(facts.tables).sort()
        const homes = laid.filter((page) => facts.tree[`pages/${page}`].home)
        const pairs: Verdict[] = laid.length > 0 ? [['pair', plain(laid) === plain(names), [laid, names]], ['home', homes.length < 2, homes]] : []
        return [...facts.near.map((tree) => same('near', facts.tree, tree)), ...pairs, ..._copied(facts), same('refs', facts.tree, facts.mended)]
}

const _LIST = /^\s*\[\s*("(?:[^"\\]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*"\s*(,\s*"(?:[^"\\]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*"\s*)*)?\]\s*$/

const _kindOf = (looks: any[][], col: string): Json => looks.find(([row, on, name]) => row === 0 && on === col && name === 'kind')?.[3] ?? null

const _MIXED: Json[] = [null, '', 'text', 'multi', 'table', 'created', 'updated']

export const isMixed = (looks: any[][], col: string) => _MIXED.includes(_kindOf(looks, col))

export const shownOf = (looks: any[][], col: string, text: string) => (_kindOf(looks, col) === 'multi' && /^\["[^",\\、，،]+"(,"[^",\\、，،]+")*\]$/.test(text) ? JSON.parse(text).join(', ') : text)

export const heldOf = (looks: any[][], col: string, value: Json): Json => {
        const kind = _kindOf(looks, col)
        const text = String(value ?? '')
        const thin = text.replace(/[！-～]/g, (it) => String.fromCharCode(it.charCodeAt(0) - 0xfee0)).replace(/[−ー]/g, '-')
        if (kind === 'number' && /\d/.test(thin) && /^[\d+\-,.%¥￥$円 ]+$/.test(thin)) return thin
        if (kind !== 'multi' || text === '') return value
        if (_LIST.test(text)) return JSON.stringify(JSON.parse(text))
        const inner = /^\[[^[\]]*,[^[\]]*\]$/.test(text) ? text.slice(1, -1) : text
        const items = inner.split(inner.includes(',') ? ',' : /[、，،]/).map((it) => it.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').trim())
        return items.some(Boolean) ? JSON.stringify([...new Set(items.filter(Boolean))]) : null
}
