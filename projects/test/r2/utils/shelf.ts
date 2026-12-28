import * as Y from 'yjs'
import { createR2, r2Files } from 'ai-ax/server/r2'
import { TREE } from 'ai-ax/share'

export const RULES: Record<string, string> = {
        target: '操作は、選択中の行だけに適用される',
        shown: '選択中の行は、画面に表示されている行に含まれる',
        calm: '選択していない file は、名前も親 folder も内容も変わらない',
        shelf: '操作の後の一覧は、storage にある file と一致し、親の無い item (orphan) が無い',
        undo: 'undo すると、前の一覧と内容に戻る',
        kept: 'storage の何回目の呼び出しが失敗しても、内容は失われず、一覧は storage の object と一致する',
        empty: '失敗の後でごみ箱を空にしても、ごみ箱の外に表示されている file は開ける',
        shut: 'ごみ箱にある file は published object を持たず、公開もできない。published object が削除されるのは、ごみ箱へ移した file と削除した file だけ',
        race: 'ごみ箱への移動と公開が concurrent に実行され、storage のどの呼び出しの間に interleave しても、ごみ箱にある file は published object を持たない',
}

export type Pair = [path: string, text: string]

const NOW = Date.parse('2026-01-02T03:04:05Z')

const FILES = ['r1.txt', 'r2.txt', 'A/a1.txt', 'A/r1.txt', 'A/B/b1.txt', 'C/c1.txt', 't1.txt', 'old/r9.txt']

const SITES: Pair[] = [['board', 's1'], ['A/plan', 's2']]

export const plain = JSON.stringify

const sorted = <T>(list: T[]) => [...list].sort((a, b) => (plain(a) < plain(b) ? -1 : 1))

export const isUnder = (path: string, head: string) => path === head || path.startsWith(`${head}/`)

export const isGone = (path: string) => isUnder(path, '.trash')

export const idsOf = ({ id }: any): string[] => [id].flat().filter(Boolean)

const OPS = ['write', 'edit', 'move', 'remove', 'restore', 'pin', 'rename', 'create', 'undo', 'redo', 'empty', 'sync']

const OPEN = ['home', 'form']

export const isShut = (sites: Pair[], open: string[]) => sites.every(([path, site]) => !isGone(path) || !open.includes(site))

export const liveOf = (sites: Pair[]) => [...new Set(sites.filter(([path]) => !isGone(path)).map(([, site]) => site))].sort()

// @NOTE node は 1 人分の file の一覧。form は一覧への操作で、fail は storage (framework の store) の何回目の呼び出しを失敗させるか
export const createShelf = async (store: any) => {
        const doc = new Y.Doc()
        const files = r2Files(store.bucket, 'u')
        const r2 = createR2({ store: files, doc, quota: 1e9 })
        const act = (type: string, input: any = {}): Promise<any> => r2.run({ type, ...input }).catch((cause: any) => ({ error: String(cause.message) }))
        for (const path of FILES) await act('write', { path, content: path })
        for (const [path, site] of SITES) {
                await store.bucket.put(`u/${path}`, '', { customMetadata: { kind: 'planner', site } })
                await store.bucket.put(`u/.ax/${site}/0`, path)
        }
        for (const id of ['t1.txt', 'old']) await act('remove', { id })
        await act('create', { kind: 'folder', name: 'E', parent: '' })
        await act('sync')
        const held = async (): Promise<any[]> => (await store.bucket.list()).objects.filter(({ key }: any) => key.startsWith('u/') && !key.startsWith('u/.ax/'))
        const bodies = async (): Promise<Pair[]> => {
                const all = await Promise.all((await held()).map(async ({ key, customMetadata: { site } }: any): Promise<Pair> => [key.slice(2), await store.bucket.get(site ? `u/.ax/${site}/0` : key).then((it: any) => (it ? it.text() : 'lost'))]))
                return sorted(all.filter(([path]) => !path.endsWith('/')))
        }
        const sites = async (): Promise<Pair[]> => (await held()).filter((it: any) => it.customMetadata.site).map((it: any): Pair => [it.key.slice(2), it.customMetadata.site])
        const open = async () => {
                for (const site of liveOf(await sites())) for (const name of OPEN) await store.bucket.put(`.pub/${site}/${name}`, site)
        }
        await open()
        store.fail('')
        return {
                ...Object.fromEntries(OPS.map((type) => [type, (input: any = {}) => r2.run({ type, ...input })])),
                fail: ({ left = 0, isAfter = false }: any) => store.fail(left ? (isAfter ? 'done' : 'call') : '', left),
                hold: ({ left }: any) => store.fail('hold', left),
                held: () => store.held(),
                free: () => store.free(),
                // @NOTE service の公開と同じ順 (所有者の確認、published object の write、再確認)。write だけが mock で、前後の 2 つは実装を使う
                publish: async ({ site }: any) => (await files.holds(site)) && store.bucket.put(`.pub/${site}/home`, site).then(() => files.seal(site)),
                open,
                async dump() {
                        const [calls, found] = [store.calls(), await sites()]
                        const shown = (await store.bucket.list()).objects.filter(({ key }: any) => key.startsWith('.pub/')).map(({ key }: any) => key.split('/')[1])
                        const holds: string[] = []
                        for (const site of new Set(found.map(([, site]) => site))) if (await files.holds(site)) holds.push(site)
                        return { tree: Object.fromEntries(doc.getMap(TREE).entries()) as Record<string, any>, bodies: await bodies(), calls, sites: found, open: [...new Set(shown)], holds: holds.sort() }
                },
        }
}

export const shelfOf = (tree: Record<string, any>) => Object.keys(tree).filter((key) => key.startsWith('files/')).map((key) => key.slice(6)).sort()

export const isTidy = (tree: Record<string, any>, now: Pair[]) => {
        const shelf = shelfOf(tree)
        const isLost = (id: string) => tree[`files/${id}`].parent && !isGone(id) && !tree[`files/${tree[`files/${id}`].parent}`]
        return plain(shelf.filter((id) => tree[`files/${id}`].kind !== 'folder')) === plain(now.map(([path]) => path).sort()) && !shelf.some(isLost)
}
