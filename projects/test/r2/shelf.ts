import * as Y from 'yjs'
import { createR2, r2Files } from 'ai-ax/server/r2'
import { TREE } from 'ai-ax/share'

export const RULES: Record<string, string> = {
        target: '操作は、選んでいる行だけに届く',
        shown: '選んでいる行は、画面に見えている行の中に収まる',
        calm: '選んでいない file は、名前も場所も中身も変わらない',
        shelf: '操作の後の一覧は、storage にある file と一致し、親の無い項目が無い',
        undo: '元に戻すと、前の一覧と中身に戻る',
        kept: 'storage の何回目の呼び出しが失敗しても、中身は無くならず、一覧は実体と一致する',
        empty: '失敗の後でごみ箱を空にしても、ごみ箱の外に見えている file は開ける',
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

// @NOTE node は 1 人分の file の棚。form は棚への操作で、fail が storage (framework の store) の何回目の呼び出しを壊すか
export const createShelf = async (store: any) => {
        const doc = new Y.Doc()
        const r2 = createR2({ store: r2Files(store.bucket, 'u'), doc, quota: 1e9 })
        const act = (type: string, input: any = {}): Promise<any> => r2.run({ type, ...input }).catch((cause: any) => ({ error: String(cause.message) }))
        for (const path of FILES) await act('write', { path, content: path })
        for (const [path, site] of SITES) {
                await store.bucket.put(`u/${path}`, '', { customMetadata: { kind: 'planner', site } })
                await store.bucket.put(`u/.ax/${site}/0`, path)
        }
        for (const id of ['t1.txt', 'old']) await act('remove', { id })
        await act('create', { kind: 'folder', name: 'E', parent: '' })
        await act('sync')
        const bodies = async (): Promise<Pair[]> => {
                const { objects } = await store.bucket.list()
                const all = await Promise.all(objects.map(async ({ key, customMetadata: { site } }: any): Promise<Pair> => [key.slice(2), await store.bucket.get(site ? `u/.ax/${site}/0` : key).then((it: any) => (it ? it.text() : 'lost'))]))
                return sorted(all.filter(([path]) => !path.startsWith('.ax/') && !path.endsWith('/')))
        }
        store.fail('')
        return {
                ...Object.fromEntries(OPS.map((type) => [type, (input: any = {}) => r2.run({ type, ...input })])),
                fail: ({ left = 0, isAfter = false }: any) => store.fail(left ? (isAfter ? 'done' : 'call') : '', left),
                async dump() {
                        const calls = store.calls()
                        return { tree: Object.fromEntries(doc.getMap(TREE).entries()) as Record<string, any>, bodies: await bodies(), calls }
                },
        }
}

export const shelfOf = (tree: Record<string, any>) => Object.keys(tree).filter((key) => key.startsWith('files/')).map((key) => key.slice(6)).sort()

export const isTidy = (tree: Record<string, any>, now: Pair[]) => {
        const shelf = shelfOf(tree)
        const isLost = (id: string) => tree[`files/${id}`].parent && !isGone(id) && !tree[`files/${tree[`files/${id}`].parent}`]
        return plain(shelf.filter((id) => tree[`files/${id}`].kind !== 'folder')) === plain(now.map(([path]) => path).sort()) && !shelf.some(isLost)
}
