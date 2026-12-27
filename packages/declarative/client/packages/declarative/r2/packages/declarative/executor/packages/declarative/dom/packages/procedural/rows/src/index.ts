import { isDrive, localOf } from '@ai-ax/client-r2-share'
import type { Entry, Node } from '@ai-ax/client-r2-share'

export { tabsOf } from './tabs.ts'

const _FILES = 'files/'

const _isFolder = (entry: Entry) => entry.kind === 'folder'

const _entriesOf = (snap: Record<string, any>): Entry[] => Object.keys(snap).filter((key) => key.startsWith(_FILES)).map((key) => snap[key])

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

let _short: Intl.DateTimeFormat | null = null

const _stamp = (iso: string, now: number) => {
        const [at, today] = [new Date(iso), new Date(now)]
        if (at.toDateString() === today.toDateString()) return `${at.getHours()}:${_pad(at.getMinutes())}`
        if (at.getFullYear() === today.getFullYear()) return (_short ??= new Intl.DateTimeFormat([`${globalThis.document?.documentElement.lang || 'en'}-u-ca-gregory-nu-latn`, 'en'], { month: 'short', day: 'numeric' })).format(at)
        return `${at.getFullYear()}/${_pad(at.getMonth() + 1)}/${_pad(at.getDate())}`
}

const _within = (iso: string, span: string, now: number) => {
        const [at, today] = [new Date(iso), new Date(now)]
        const tests: Record<string, boolean> = { today: at.toDateString() === today.toDateString(), week: now - at.getTime() < 7 * _DAY, month: now - at.getTime() < 30 * _DAY, year: at.getFullYear() === today.getFullYear(), 'last-year': at.getFullYear() === today.getFullYear() - 1 }
        return tests[span] ?? true
}

const _order = new Intl.Collator(undefined, { numeric: true })

const _byKind = (left: Entry, right: Entry) => Number(_isFolder(right)) - Number(_isFolder(left))

const _byName = (left: Entry, right: Entry) => _byKind(left, right) || _order.compare(left.name, right.name)

const _byDate = (left: Entry, right: Entry) => right.iso.localeCompare(left.iso)

const _SORTS: Record<string, (left: Entry, right: Entry) => number> = { name: _byName, '-name': (left, right) => _byKind(left, right) || _byName(right, left), date: (left, right) => _byKind(left, right) || _byDate(right, left) }

const _typeOf = (entry: Entry) => (_isFolder(entry) ? '' : _extOf(entry.name) || (entry.kind === 'file' ? '' : entry.kind))

const _view = (snap: Snap, now: number, depth?: number) => {
        const _isTree = depth !== undefined
        const _active = _isTree && !snap.mode ? snap.file || snap.folder : snap.picked
        const _checked = new Set(localOf(snap).checked)
        return (entry: Entry): Node => {
                const _isOpen = _isFolder(entry) && (snap.expand ?? []).includes(entry.id)
                const _isChecked = !_isTree && _checked.has(entry.id)
                return { ...entry, depth, isOpen: _isOpen, isFolder: _isFolder(entry), isActive: entry.id === _active, isPinned: (snap.pins ?? []).includes(entry.id), where: snap.query ? entry.parent : '', isChecked: _isChecked, isMany: _isChecked && _checked.size > 1, size: _isFolder(entry) ? '—' : _sizeOf(entry.bytes), date: _stamp(entry.iso, now), type: _typeOf(entry) } as Node
        }
}

const _isInner = (snap: Snap, id: string) => id.split('/').some((_, at, names) => at > 1 && !!snap[`${_FILES}${names.slice(0, at).join('/')}`])

const _base = (snap: Snap): Entry[] => {
        const { mode = '', folder = '' } = snap
        const alive = _entriesOf(snap).filter((entry) => !entry.trashed)
        const files = alive.filter((entry) => !_isFolder(entry))
        if (mode === 'trash') return _entriesOf(snap).filter((entry) => entry.trashed && !_isInner(snap, entry.id))
        if (mode === 'recent') return files.sort(_byDate).slice(0, _RECENT)
        if (mode === 'storage') return files.sort((left, right) => right.bytes - left.bytes)
        if (mode === 'all') return alive.filter((entry) => entry.site)
        if (mode !== '') return alive.filter((entry) => entry.kind === mode)
        return snap.query ? alive.filter((entry) => folder === '' || entry.id.startsWith(`${folder}/`)) : alive.filter((entry) => entry.parent === folder)
}

const _chips = (rows: Entry[], { filters = {}, query = '' }: Snap, now: number) =>
        rows.filter((entry) => {
                const isKind = !filters.kind || entry.kind === filters.kind
                const isSpan = !filters.updated || _within(entry.iso, filters.updated, now)
                const isExt = !filters.ext || _extOf(entry.name) === filters.ext
                return isKind && isSpan && isExt && filters.user !== 'others' && entry.name.toLowerCase().includes(query.toLowerCase())
        })

export const treeRows = (snap: Snap, now: number, root = '', depth = 0): Node[] => {
        const kids = Map.groupBy(_entriesOf(snap).filter((entry) => !entry.trashed), (entry) => entry.parent)
        const rowsOf = (parent: string, deep: number): Node[] => (kids.get(parent) ?? []).sort(_byName).map(_view(snap, now, deep)).flatMap((node) => (node.isOpen ? [node, ...rowsOf(node.id, deep + 1)] : [node]))
        return rowsOf(root, depth)
}

export const kindRows = (snap: Snap, now: number, kind: string): Node[] => _entriesOf(snap).filter((entry) => entry.kind === kind && !entry.trashed).sort(_byName).map(_view(snap, now, 1))

export const listRows = (snap: Snap, now: number): Node[] => {
        const rows = _chips(_base(snap), snap, now)
        const isHeld = !snap.sort && ['storage', 'recent'].includes(snap.mode)
        const sorted = isHeld ? rows : [...rows].sort(_SORTS[snap.sort] ?? ((left, right) => _byKind(left, right) || _byDate(left, right)))
        return sorted.map(_view(snap, now))
}

export const suggestRows = (snap: Snap, now: number): Node[] => {
        const { mode = '', folder = '', pins = [] } = snap
        const scope = _entriesOf(snap).filter((entry) => !entry.trashed && (!_isFolder(entry) || pins.includes(entry.id)) && (folder === '' || entry.id.startsWith(`${folder}/`)))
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
        return names.map((name: string, at: number) => ({ text: at === 0 && name === '.trash' ? trash : name, path: names.slice(0, at + 1).join('/'), isLast: at === names.length - 1 }))
}

export const usageOf = ({ used = 0, total = 1 } = {}) => ({ percent: Math.min(100, (used / total) * 100), used: used >= 1073741824 ? `${(used / 1073741824).toFixed(2)} GB` : `${Math.round(used / 1048576)} MB`, total: `${Math.round(total / 1073741824)} GB` })
