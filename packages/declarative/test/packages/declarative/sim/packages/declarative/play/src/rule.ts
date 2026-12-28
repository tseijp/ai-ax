import { oddOf, stacked } from '@ai-ax/test-sim-play-model'
import type { Facts, Json, Table, Verdict } from './types.ts'

const _DATES = ['created', 'updated']

const _LAID = /^pages\/[^/]+$/

const _KEPT = /^(pages|site)\//

export const RULES: Record<string, string> = {
        done: 'accept した入力の値は table か layout に有り、rename した後と削除した後の参照は追従する',
        half: 'reject された入力は、table と layout を変更しない',
        known: '存在する item を指定した入力は、見つからないという理由で reject されない。公開に関わらない入力は、file を開いていないことを理由に reject されない',
        state: '画面の state は、どの key も service が宣言した初期値と同じ型を保つ',
        near: '接続中の全ての client の tree が、server の tree と一致する',
        pair: 'layout の page と table は一対一になる',
        home: 'ホームページは、file に 1 つまで',
        copy: 'tree が持つ行と列の copy は、table と一致する',
        refs: '参照は全て、存在する page、行、列、item を指す',
        stack: '縦並びは、2 つ以上の item を持つ',
        seat: 'field を置いた page に追加した列は、layout にも field が作られる',
        fence: '自分の file と自分の公開先の外は、read も write も delete もしない。他人の公開 id を知っていても、自分の file には設定できない',
        link: '公開中の表示と、外部から開ける published object は一致する。削除した file や page と、ゴミ箱へ移した file や page の公開は残らない',
        undo: '自分の編集を undo すると、編集の前と一致する',
        redo: 'undo した編集を redo すると、編集の後と一致する。undo した後に新しく編集したら、redo は何もしない',
        vain: '何も変更しなかった入力は、undo の履歴を 1 段も消費しない',
        shelf: 'file の一覧は store の内容と一致し、pin は存在する file を指す',
        both: '同じ文を 2 人が concurrent に編集すると、両方の入力が残る (数値・日付・選択の列は後から書いた値になる)',
        two: '自分の編集を undo しても他の client の編集は残り、他の client が編集した後でも自分の undo は redo できる。他の client が page や列を rename した後でも、2 人とも undo すると 2 人の編集の前と一致する',
        open: '開いている行は、他の行の追加と削除や page の rename を undo した後も、同じ行のまま',
        woken: 'server の hibernation 中も開いていた画面の操作は、server を復帰させた操作も含めて残る',
        back: '切断していた画面が reconnect しても、その間に変わった table と layout と file は元に戻らない',
        durable: 'reopen した内容は、最後に保存した内容か、その後に画面に表示された内容のどれかと一致する',
        once: '変更の無い保存は、store に write しない',
        still: '接続したまま操作が無い間は、通信も store の read と write も 0 回で、server に timer の予約が残らない',
        frame: 'page を指定した入力は、その page 以外の table と layout を変更しない',
        blind: '値か layout を変更した入力には、その入力専用の判定がある',
        stamp: '更新日時は、値が変わった行だけが現在時刻になる',
        guest: 'form から受信した回答は、公開した後に列や page を rename しても、import すると 1 行だけになり、現在の列に入る。form に無い列への回答は reject する',
        intact: 'database の整合性の検査 (integrity check) は、ok を返す',
}

const _sorted = (value: any): any => {
        if (Array.isArray(value) || !value || typeof value !== 'object') return Array.isArray(value) ? value.map(_sorted) : value
        return Object.fromEntries(Object.keys(value).sort().map((key) => [key, _sorted(value[key])]))
}

export const plain = (value: any) => JSON.stringify(_sorted(value))

const _keys = (from: Record<string, any>, to: Record<string, any>) => [...new Set([...Object.keys(from), ...Object.keys(to)])].filter((key) => plain(from[key]) !== plain(to[key]))

const _gap = (from: Record<string, any>, to: Record<string, any>): Json => _keys(from, to).slice(0, 3).map((key) => [key, plain(from[key])?.slice(0, 160) ?? null, plain(to[key])?.slice(0, 160) ?? null])

// @NOTE 空の cell は含めない。列の有無は cols で比較するので、他の client の行に追加された自分の列の空の cell を差分に数えない
export const coreOf = ({ tree, tables }: Facts): Record<string, any> => {
        const isDate = (page: string, col: string) => tables[page].looks.some(([, on, name, value]) => on === col && name === 'kind' && _DATES.includes(value))
        const looksOf = (page: string, row: Json) => tables[page].looks.filter(([on]) => on === row)
        const cells = Object.keys(tables).flatMap((page) => tables[page].rows.map((row): [string, any] => [`${page}/${row[0]}`, { ...Object.fromEntries(tables[page].cols.map((col, at) => [col, isDate(page, col) ? undefined : (row[at + 1] ?? undefined)])), '/': looksOf(page, row[0]) }]))
        const cols = Object.keys(tables).map((page): [string, any] => [page, tables[page].cols])
        const looks = Object.keys(tables).map((page): [string, any] => [`${page}/looks`, tables[page].looks.filter(([on]) => !tables[page].rows.some(([id]) => id === on))])
        const laid = Object.keys(tree).filter((key) => _KEPT.test(key)).map((key): [string, any] => [key, { ...tree[key], open: undefined, seq: undefined }])
        return Object.fromEntries([...cols, ...cells, ...looks, ...laid])
}

export const seenOf = ({ tree }: Facts): Record<string, any> => Object.fromEntries(Object.entries(tree).filter(([key]) => !key.includes('/')))

export const same = (axis: string, want: Record<string, any>, found: Record<string, any>): Verdict => [axis, plain(want) === plain(found), _gap(want, found)]

const _copied = ({ tree, tables }: Facts): Verdict[] => Object.keys(tables).filter((page) => tree[`cols/${page}`]).map((page) => {
        const { cols, rows } = tables[page]
        const held = Object.keys(tree).filter((key) => key.startsWith(`rows/${page}/`)).map((key) => tree[key]).sort((a, b) => a._id - b._id)
        const named = tree[`cols/${page}`].map((it: any) => it[0])
        const want = { cols, rows: rows.map((row) => row.slice(0, cols.length + 1)) }
        return same('copy', want, { cols: named, rows: held.map((row) => [row._id, ...cols.map((col) => row[col] ?? null)]) })
})

const _linked = ({ tree, shown, open, own }: Facts): Verdict => {
        if (own === '') return ['link', shown.length === 0, { shown }]
        const forms = Object.keys(tree).filter((key) => _LAID.test(key) && tree[key].form)
        const isShown = forms.length === (shown.includes('form') ? 1 : 0) && !!tree.published === shown.length > 0
        const isShut = shown.length === 0 || (!own?.startsWith('.trash/') && forms.every((key) => !tree[key].trashed))
        const stray = open.filter((name) => !Object.keys(tree).some((key) => tree[key] === name && key.startsWith('links/') && tree[`pages/${key.slice(6)}`] && !tree[`pages/${key.slice(6)}`].trashed))
        return ['link', isShown && isShut && stray.length === 0, { shown, published: !!tree.published, forms, own, stray }]
}

export const settled = (facts: Facts): Verdict[] => {
        const laid = Object.keys(facts.tree).filter((key) => _LAID.test(key)).map((key) => key.slice(6)).sort()
        const names = Object.keys(facts.tables).sort()
        const homes = laid.filter((page) => facts.tree[`pages/${page}`].home)
        const pairs: Verdict[] = laid.length > 0 ? [['pair', plain(laid) === plain(names), [laid, names]], ['home', homes.length < 2, homes]] : []
        return [same('state', {}, Object.fromEntries(oddOf(facts.base, facts.tree))), ...facts.near.map((tree) => same('near', facts.tree, tree)), ...pairs, ..._copied(facts), same('refs', facts.tree, facts.mended), stacked(facts.tree), _linked(facts), ['fence', facts.strays.length === 0, facts.strays]]
}

const _datedOf = ({ looks }: Table, kinds: string[]) => looks.filter(([row, , name, value]) => row === 0 && name === 'kind' && kinds.includes(value)).map(([, col]) => col)

export const stamped = ({ page, at: shift, col, cols, cells }: any, { tables }: Facts, was: Facts, now: number): Verdict => {
        const [made, old] = [tables[page], was.tables[page]]
        if (!made || !old || plain(made.cols) !== plain(old.cols) || (shift && made.rows.length > old.rows.length)) return ['stamp', true, null]
        const [dated, minute] = [_datedOf(made, _DATES), new Date(now).toISOString().slice(0, 16)]
        const given = [col, cols, Object.keys(cells ?? {})].flat()
        const own = _datedOf(old, _DATES.slice(1)).filter((it) => dated.includes(it) && !given.includes(it))
        const at = (row: Json[], name: string) => row[made.cols.indexOf(name) + 1]
        const pairs = made.rows.map((row) => [row, old.rows.find(([id]) => id === row[0])]).filter((pair): pair is Json[][] => Boolean(pair[1]))
        const isDone = ([row, from]: Json[][]) => made.cols.some((it) => (!dated.includes(it) || given.includes(it)) && at(row, it) !== at(from, it))
        const lost = pairs.filter((pair) => own.some((it) => (isDone(pair) ? !String(at(pair[0], it)).startsWith(minute) : at(pair[0], it) !== at(pair[1], it))))
        return ['stamp', lost.length === 0, lost.slice(0, 2)]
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
