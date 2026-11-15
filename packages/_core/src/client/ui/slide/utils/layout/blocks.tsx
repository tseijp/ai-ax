import type { Model } from './model'
import type { Sections } from './sections'
import type { ElementEntry, SectionEntry } from '../../types'
const img = (height: number) => ({ kind: 'image', src: '', height })
const txt = (heading: string, extra: object = {}) => ({ kind: 'text', rich: { heading, ...extra } })
const grp = (kids: any[]) => ({ kind: 'group', kids })
export const layouts: Record<string, any[]> = {
        'img-text': [img(280), grp([txt('題名'), txt('標準テキスト')])],
        'side-large': [grp([img(185), img(185)]), img(390)],
        pairs: [img(110), grp([txt('小見出し'), txt('標準テキスト')]), img(110), grp([txt('小見出し'), txt('標準テキスト')])],
        'imgs-text': [grp([img(210), txt('見出し', { align: 'center' }), txt('標準テキスト', { align: 'center' })]), grp([img(210), txt('見出し', { align: 'center' }), txt('標準テキスト', { align: 'center' })])],
        cols3: [0, 1, 2].map(() => grp([img(245), txt('見出し', { align: 'center' }), txt('標準テキスト', { align: 'center' })])),
        row4: [0, 1, 2, 3].map(() => grp([img(195), txt('標準テキスト', { align: 'center' })])),
}
export const createBlocks = (m: Model, s: Sections) => {
        const { ai, target, taken, element, elemPath, groupItems, itemPath, richInit, touch, uid } = m
        const retarget = (id: string | undefined, kind: string, fn: (t: { path: string; value: any }) => string): string => {
                const t = target(id)
                if (!t || t.value.kind !== kind) return `no ${kind} selected`
                return fn(t)
        }
        const addBlock = ({ variant, id }: { variant: string; id?: string }): object | string => {
                const layout = layouts[variant]
                if (!layout) return `unknown variant: ${variant}`
                if (taken(id)) return `exists: ${id}`
                let out: SectionEntry
                const made: { key: string; kind: string }[] = []
                ai.tx(() => {
                        out = s.addSection({ kind: 'grid', variant, ...(id ? { id } : {}) })
                        layout.forEach((item, i) => {
                                const e = uid('e')
                                const { kids, rich, ...rest } = item
                                ai[elemPath(out.id, e)] = { id: e, pos: i, ...rest }
                                if (rich) richInit(elemPath(out.id, e), '', rich)
                                made.push({ key: `${out.id}:${e}`, kind: rest.kind, ...(rich?.heading ? { heading: rich.heading } : {}) })
                                kids?.forEach((kid: any, j: number) => {
                                        const cid = uid('e')
                                        const { rich: kidRich, ...kidRest } = kid
                                        ai[itemPath(out.id, e, cid)] = { id: cid, pos: j, ...kidRest }
                                        if (kidRich) richInit(itemPath(out.id, e, cid), '', kidRich)
                                        made.push({ key: `${out.id}:${e}:${cid}`, kind: kidRest.kind, ...(kidRich?.heading ? { heading: kidRich.heading } : {}) })
                                })
                        })
                })
                return { ...out!, items: made }
        }
        const addGroup = ({ id }: { id?: string } = {}): object | string => {
                if (taken(id)) return `exists: ${id}`
                if (!id && s.addGroupItem({ kind: 'text', rich: { heading: '見出し' } })) return s.addGroupItem({ kind: 'text', rich: { heading: '標準テキスト' } })!
                let out: ElementEntry
                const made: { key: string; kind: string }[] = []
                let key = ''
                ai.tx(() => {
                        const sec = s.addSection({ kind: 'grid', cols: 1, ...(id ? { id } : {}) })
                        const gid = uid('e')
                        out = { id: gid, pos: 0, col: 0, kind: 'group' } as ElementEntry
                        ai[elemPath(sec.id, gid)] = out
                        ;['見出し', '標準テキスト'].forEach((heading, pos) => {
                                const kid = { id: uid('e'), pos, kind: 'text' }
                                ai[itemPath(sec.id, gid, kid.id)] = kid
                                richInit(itemPath(sec.id, gid, kid.id), '', { heading })
                                made.push({ key: `${sec.id}:${gid}:${kid.id}`, kind: 'text' })
                        })
                        ai.selected = `${sec.id}:${gid}`
                        key = `${sec.id}:${gid}`
                })
                return { ...out!, key, items: made }
        }
        const addCaption = ({ id }: { id?: string } = {}): string => {
                const [sid, a, b] = (id ?? ai.selected).split(':')
                if (!a) return 'no image selected'
                if (b) {
                        const el = ai[itemPath(sid, a, b)]
                        if (!el || el.kind !== 'image') return 'no image selected'
                        const tid = uid('e')
                        ai.tx(() => {
                                groupItems(sid, a)
                                        .filter((q) => q.pos > el.pos)
                                        .forEach((q) => (ai[itemPath(sid, a, q.id)] = { ...q, pos: q.pos + 1 }))
                                ai[itemPath(sid, a, tid)] = { id: tid, pos: el.pos + 1, kind: 'text' }
                                richInit(itemPath(sid, a, tid))
                                Object.assign(ai, { selected: `${sid}:${a}:${tid}`, formatMenu: '' })
                                touch()
                        })
                        return `caption added: ${sid}:${a}:${tid}`
                }
                const el = element(sid, a)
                if (!el || el.kind !== 'image') return 'no image selected'
                const gid = uid('e')
                const tid = uid('e')
                ai.tx(() => {
                        ai[elemPath(sid, gid)] = { id: gid, pos: el.pos, col: el.col ?? 0, kind: 'group' }
                        delete ai[elemPath(sid, a)]
                        ai[itemPath(sid, gid, a)] = { ...el, pos: 0, col: 0 }
                        ai[itemPath(sid, gid, tid)] = { id: tid, pos: 1, kind: 'text' }
                        richInit(itemPath(sid, gid, tid))
                        Object.assign(ai, { selected: `${sid}:${gid}:${tid}`, formatMenu: '' })
                        touch()
                })
                return `wrapped into group ${gid}, caption ${tid}`
        }
        const carousel = (id: string | undefined, fn: (v: any) => { patch: object; out: string } | string): string =>
                retarget(id, 'carousel', (t) => {
                        const got = fn(t.value)
                        if (typeof got === 'string') return got
                        ai.tx(() => ((ai[t.path] = { ...t.value, ...got.patch }), (ai.formatMenu = ''), touch()))
                        return got.out
                })
        return { retarget, addBlock, addGroup, addCaption, carousel }
}
