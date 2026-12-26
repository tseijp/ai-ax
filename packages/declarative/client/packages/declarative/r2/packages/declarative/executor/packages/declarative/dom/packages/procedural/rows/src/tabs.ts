const _TAB_MAX = 136

const _TAB_PAD = 27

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
