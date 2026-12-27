import type { Item, Section } from './shape.ts'

const _TRACKS = 12

const _fit = (span: number) => Math.min(_TRACKS, Math.max(1, span))

const _wideOf = (span: number, count: number) => (span ? _fit(span) : Math.max(1, Math.floor(_TRACKS / count)))

const _itemsOf = (all: Section[], sid: string): Item[] => all.find(({ id }) => id === sid)?.items ?? []

const _isGone = ({ id, kids }: Item, gone: string) => id === gone || (kids?.length === 1 && kids[0].id === gone)

const _heirOf = ({ id, kids }: Item, gone: string) => {
        const rest = (kids ?? []).filter((kid) => kid.id !== gone)
        return kids?.length === 2 && rest.length === 1 ? rest[0].id : id
}

export const widthsOf = (was: Section[], now: Section[], [to, id]: string[], item: Item, { span: given = 0, others = [] }: { span?: number; others?: { id: string; span?: number }[] }): [want: [string, number][], found: [string, number][]] => {
        const pushed = (it: Item) => others.find((on) => on.id.split(':').pop() === it.id)?.span ?? it.span
        const [old, made] = [_itemsOf(was, to), _itemsOf(now, to)]
        const own = old.some((it) => it.id === id) ? _wideOf(item.span, old.length) : _wideOf(item.span, made.length)
        const want = [...old.filter((it) => !_isGone(it, id)).map((it): [string, number] => [_heirOf(it, id), _wideOf(pushed(it), old.length)]), [id, given > 0 ? _fit(given) : own] as [string, number]].sort()
        const found = made.map((it): [string, number] => [it.id, _wideOf(it.span, made.length)]).sort()
        const [need, used] = [want, found].map((list) => list.reduce((sum, it) => sum + it[1], 0))
        const kept = given > 0 && made.length - 1 <= _TRACKS - _fit(given) ? found.filter((it) => it[0] === id) : []
        return need > _TRACKS ? [[['', _TRACKS], ...kept.map((it): [string, number] => [it[0], _fit(given)])], [['', made.length > _TRACKS ? _TRACKS : used], ...kept]] : [want, found]
}
