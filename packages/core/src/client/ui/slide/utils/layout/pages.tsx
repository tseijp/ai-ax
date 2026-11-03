import { lastPageLabel } from '../../const'
import type { Model } from './model'
import type { PageEntry } from '../../types'
export const createPages = (m: Model) => {
        const { ai, page, pages, pagePath, dropSubtree, dup, uid } = m
        const createPage = ({ name, parent }: { name?: string; parent?: string } = {}): PageEntry => {
                const siblings = pages().filter((p) => (p.parent ?? '') === (parent ?? ''))
                const e: PageEntry = { id: uid('p'), name: name ?? `ページ ${pages().length + 1}`, pos: siblings.length, at: Date.now(), ...(parent ? { parent } : {}) }
                ai.tx(() => {
                        ai[pagePath(e.id)] = e
                        const mother = parent ? page(parent) : undefined
                        if (mother) ai[pagePath(mother.id)] = { ...mother, open: true }
                        Object.assign(ai, { page: e.id, active: '', selected: '' })
                })
                return e
        }
        const removePage = ({ id }: { id: string }): string => {
                const p = page(id)
                if (!p) return `not found: ${id}`
                if (p.home) return 'ホームページは削除できません'
                if (!p.trashed && pages().filter((q) => !q.trashed).length <= 1) return lastPageLabel
                if (!p.trashed) {
                        ai.tx(() => ((ai[pagePath(id)] = { ...p, trashed: true }), ai.page === id && (ai.page = pages().find((q) => q.home && !q.trashed)?.id ?? pages().find((q) => !q.trashed && q.id !== id)?.id ?? id)))
                        return `trashed ${p.name}`
                }
                const targets = [
                        id,
                        ...pages()
                                .filter((q) => q.parent === id)
                                .map((q) => q.id),
                ]
                ai.tx(() => targets.forEach((pid) => dropSubtree(pagePath(pid))))
                return `deleted ${p.name}`
        }
        const copyPage = ({ id }: { id: string }): PageEntry => {
                const p = page(id)
                if (!p) return { id: '', name: `not found: ${id}`, pos: -1 }
                const siblings = pages().filter((q) => (q.parent ?? '') === (p.parent ?? ''))
                const e: PageEntry = { ...p, id: uid('p'), name: `「${p.name}」のコピー`, pos: p.pos + 1, home: undefined, at: Date.now() } as any
                ai.tx(() => {
                        siblings.filter((q) => q.pos > p.pos).forEach((q) => (ai[pagePath(q.id)] = { ...q, pos: q.pos + 1 }))
                        ai[pagePath(e.id)] = e
                        const head = `${pagePath(id)}/`
                        const cloned: [string, any][] = []
                        ai.data().forEach((v: any, k: string) => k.startsWith(head) && cloned.push([`${pagePath(e.id)}/${k.slice(head.length)}`, dup(v)]))
                        cloned.forEach(([k, v]) => (ai[k] = v))
                })
                return e
        }
        const movePage = ({ id, parent, before }: { id: string; parent?: string; before?: string }): string => {
                const p = page(id)
                if (!p) return `not found: ${id}`
                if (parent === id) return 'cannot nest into itself'
                const from = pages().filter((q) => (q.parent ?? '') === (p.parent ?? '') && q.id !== id)
                const to = pages().filter((q) => (q.parent ?? '') === (parent ?? '') && q.id !== id)
                const at = before ? to.findIndex((q) => q.id === before) : to.length
                const pos = at < 0 ? to.length : at
                ai.tx(() => {
                        from.forEach((q, i) => (ai[pagePath(q.id)] = { ...q, pos: i }))
                        to.forEach((q, i) => (ai[pagePath(q.id)] = { ...q, pos: i < pos ? i : i + 1 }))
                        ai[pagePath(id)] = { ...p, parent: parent || undefined, pos } as any
                })
                return `moved ${p.name}`
        }
        const patchPage = (id: string, fn: (p: PageEntry) => Partial<PageEntry>, done: (p: PageEntry) => string, extra: object = {}): string => {
                const p = page(id)
                if (!p) return `not found: ${id}`
                ai.tx(() => ((ai[pagePath(id)] = { ...p, ...fn(p) }), Object.assign(ai, extra)))
                return done(p)
        }
        const setPage = ({ id }: { id: string }): string => {
                const p = page(id)
                if (!p || p.trashed) return `not found: ${id}`
                ai.tx(() => Object.assign(ai, { page: id, selected: '', active: m.sections(id)[0]?.id ?? '' }))
                return `page: ${p.name}`
        }
        const pickPage = ({ id }: { id: string }): string => {
                if (id !== '' && !page(id)) return `not found: ${id}`
                ai.tx(() => ((ai.pick = id), (ai.row = ''), id !== '' && (ai.page = id)))
                return id === '' ? 'pick cleared' : `picked ${id}`
        }
        return { createPage, removePage, copyPage, movePage, patchPage, setPage, pickPage }
}
