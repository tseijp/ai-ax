import { TRASH } from '@ai-ax/share'
import { entriesOf, isDrive, isFolder, localOf } from '@ai-ax/client-r2-share'
import type { Entry, Node } from '@ai-ax/client-r2-share'

type Snap = Record<string, any>

const _RECENT = 12

const _SUGGEST = 3

const _DAY = 86400000

const _UNITS: [size: number, name: string, digits: number][] = [[1048576, 'MB', 1], [1024, 'KB', 0]]

const _pad = (count: number) => String(count).padStart(2, '0')

const _extOf = (name: string) => (name.includes('.') ? (name.split('.').pop() ?? '').toLowerCase() : '')

const _sizeOf = (bytes: number) => {
        const [size, name, digits] = _UNITS.find(([unit]) => bytes >= unit) ?? [1, 'B', 0]
        return `${(bytes / size).toFixed(digits)} ${name}`
}

const _stamp = (iso: string, now: number) => {
        const [at, today] = [new Date(iso), new Date(now)]
        if (at.toDateString() === today.toDateString()) return `${at.getHours()}:${_pad(at.getMinutes())}`
        if (at.getFullYear() === today.getFullYear()) return `${at.getMonth() + 1}月${at.getDate()}日`
        return `${at.getFullYear()}/${_pad(at.getMonth() + 1)}/${_pad(at.getDate())}`
}

const _within = (iso: string, span: string, now: number) => {
        const [at, today] = [new Date(iso), new Date(now)]
        const tests: Record<string, boolean> = { today: at.toDateString() === today.toDateString(), week: now - at.getTime() < 7 * _DAY, month: now - at.getTime() < 30 * _DAY, year: at.getFullYear() === today.getFullYear(), 'last-year': at.getFullYear() === today.getFullYear() - 1 }
        return tests[span] ?? true
}

const _byName = (left: Entry, right: Entry) => Number(isFolder(right)) - Number(isFolder(left)) || left.name.localeCompare(right.name)

const _byDate = (left: Entry, right: Entry) => right.iso.localeCompare(left.iso)

const _typeOf = (entry: Entry) => (isFolder(entry) ? '' : _extOf(entry.name) || (entry.kind === 'file' ? '' : entry.kind))

const _view = (snap: Snap, now: number, depth = 0) => (entry: Entry): Node => {
        const isOpen = isFolder(entry) && (snap.expand ?? []).includes(entry.id)
        const active = snap.mode ? snap.picked : snap.file || snap.folder
        return { ...entry, depth, isOpen, isFolder: isFolder(entry), isActive: entry.id === active, isPinned: (snap.pins ?? []).includes(entry.id), isChecked: localOf(snap).checked.includes(entry.id), size: isFolder(entry) ? '—' : _sizeOf(entry.bytes), date: _stamp(entry.iso, now), type: _typeOf(entry) } as Node
}

const _base = (snap: Snap): Entry[] => {
        const { mode = '', folder = '' } = snap
        const alive = entriesOf(snap).filter((entry) => !entry.trashed)
        const files = alive.filter((entry) => !isFolder(entry))
        if (mode === 'trash') return entriesOf(snap).filter((entry) => entry.trashed)
        if (mode === 'recent') return files.sort(_byDate).slice(0, _RECENT)
        if (mode === 'storage') return files.sort((left, right) => right.bytes - left.bytes)
        if (mode === 'all') return alive.filter((entry) => entry.site)
        return mode === '' ? alive.filter((entry) => entry.parent === folder) : alive.filter((entry) => entry.kind === mode)
}

const _chips = (rows: Entry[], { filters = {}, query = '' }: Snap, now: number) =>
        rows.filter((entry) => {
                const isKind = !filters.kind || entry.kind === filters.kind
                const isSpan = !filters.updated || _within(entry.iso, filters.updated, now)
                const isExt = !filters.ext || _extOf(entry.name) === filters.ext
                return isKind && isSpan && isExt && filters.user !== 'others' && entry.name.toLowerCase().includes(query.toLowerCase())
        })

export const treeRows = (snap: Snap, now: number, root = '', depth = 0): Node[] =>
        entriesOf(snap)
                .filter((entry) => entry.parent === root && !entry.trashed)
                .sort(_byName)
                .map(_view(snap, now, depth))
                .flatMap((node) => (node.isOpen ? [node, ...treeRows(snap, now, node.id, depth + 1)] : [node]))

export const kindRows = (snap: Snap, now: number, kind: string): Node[] => entriesOf(snap).filter((entry) => entry.kind === kind && !entry.trashed).sort(_byName).map(_view(snap, now, 1))

export const listRows = (snap: Snap, now: number): Node[] => {
        const rows = _chips(_base(snap), snap, now)
        return (snap.mode === 'storage' ? rows : [...rows].sort((left, right) => Number(isFolder(right)) - Number(isFolder(left)) || _byDate(left, right))).map(_view(snap, now))
}

export const suggestRows = (snap: Snap, now: number): Node[] => {
        const { mode = '', folder = '', pins = [] } = snap
        const scope = entriesOf(snap).filter((entry) => !entry.trashed && (!isFolder(entry) || pins.includes(entry.id)) && (folder === '' || entry.id.startsWith(`${folder}/`)))
        if (mode !== '') return []
        return scope.sort((left, right) => Number(pins.includes(right.id)) - Number(pins.includes(left.id)) || _byDate(left, right)).slice(0, _SUGGEST).map(_view(snap, now))
}

export const optionsOf = (snap: Snap, chip: string): string[] => {
        const rows = _base(snap)
        return [...new Set(chip === 'ext' ? rows.map((entry) => _extOf(entry.name)) : rows.map((entry) => entry.kind))].filter((value) => value !== '' && (chip === 'ext' || value !== 'folder'))
}

// @MEMO mode / folder / picked は null でも落とさないこと。statement の set は 1 つずつ通知されるので、途中の状態 (mode だけ '' で folder が null など) でも描画が走る
export const crumbsOf = ({ mode, folder, picked }: Snap, trash: string) => {
        const names: string[] = String(((mode ?? '') === '' ? folder : isDrive(mode) ? picked : '') ?? '').split('/').filter(Boolean)
        return names.map((name: string, at: number) => ({ text: at === 0 && name === TRASH ? trash : name, path: names.slice(0, at + 1).join('/'), isLast: at === names.length - 1 }))
}

export const usageOf = ({ used = 0, total = 1 } = {}) => ({ percent: Math.min(100, (used / total) * 100), used: used >= 1073741824 ? `${(used / 1073741824).toFixed(2)} GB` : `${Math.round(used / 1048576)} MB`, total: `${Math.round(total / 1073741824)} GB` })

const _TAB_MAX = 136

const _TAB_PAD = 26

const _TAB_MORE = 40

const _TAB_EDGE = 2

const _tabOf = (name: string) => Math.min(_TAB_MAX, _TAB_PAD + [...name].reduce((sum, letter) => sum + (letter.charCodeAt(0) > 255 ? 12 : 7), 0))

const _spread = (names: string[], at: number, room: number, from: number, to: number): [from: number, to: number] => {
        const [left, right] = [names[from - 1], names[to]]
        const isRight = right !== undefined && _tabOf(right) <= room && (left === undefined || _tabOf(left) > room || to - at <= at - from + 1)
        const next = isRight ? right : left
        if (next === undefined || _tabOf(next) > room) return [from, to]
        return _spread(names, at, room - _tabOf(next), isRight ? from : from - 1, isRight ? to + 1 : to)
}

// @MEMO tab の幅は見積もり (_tabOf) の値で固定して描くこと。描いた幅と見積もりがずれると、全ての tab が入る幅なのに +N になったり、tab の右の button との間が空いたりする。spare は tab の右に置く button の幅
export const tabsOf = (names: string[], value: string, room: number, spare: number): number[][] => {
        const widths = names.map(_tabOf)
        const total = widths.reduce((sum, width) => sum + width, spare + _TAB_EDGE)
        const at = Math.max(0, names.indexOf(value))
        const [from, to] = total <= room ? [0, names.length] : _spread(names, at, room - spare - _TAB_EDGE - _TAB_MORE - (widths[at] ?? 0), at, at + 1)
        return [[from, to, Number(to - from >= Math.min(3, names.length)), total, _TAB_MORE], widths]
}
