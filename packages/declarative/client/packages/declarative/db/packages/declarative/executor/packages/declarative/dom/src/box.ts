import { GUTTER, SQUARE } from '@ai-ax/client-db-share'
import type { Snap } from '@ai-ax/client-db-share'

type Laid = Pick<Snap, 'lefts'>

const _LETTERS = 26

// @MEMO 指の drag で table を scroll する部品は、labelBox を通して touch-action: none を持つこと。View 全体には付けない (子の要素では外せないので、行番号の上の drag を画面全体の scroll に渡せなくなる)
export const labelBox = (left: number, top: number, width: number) => ({ position: 'absolute' as const, left: left * SQUARE, top: top * SQUARE, width: width * SQUARE, height: SQUARE, touchAction: 'none' as const })

export const boxOf = ({ lefts, left }: Laid & Pick<Snap, 'left'>, slot: number, index: number) => labelBox(lefts[index] - left + GUTTER, slot + 2, (lefts[index + 1] ?? lefts[index]) - lefts[index])

export const rangeBox = (snap: Snap, [top, start, bottom, stop]: number[]) => {
        const [left, right] = [Math.max(snap.lefts[start], snap.left), Math.min(snap.lefts[stop + 1], snap.left + snap.wide)]
        return { ...labelBox(left - snap.left + GUTTER, top + 2, Math.max(right - left, 0)), height: (bottom - top + 1) * SQUARE }
}

export const spanOf = ({ cols, lefts }: Laid & Pick<Snap, 'cols'>, left: number, wide: number) => cols.map((_, index) => index).filter((index) => lefts[index] < left + wide && lefts[index + 1] > left)

export const colAt = ({ lefts }: Laid, at: number) => lefts.findIndex((left, index) => left <= at && at < lefts[index + 1])

const _overOf = (at: number, size: number) => (at < 0 ? -1 : at >= size ? 1 : 0)

export const spotAt = (snap: Snap, root: Element, { clientX, clientY }: { clientX: number; clientY: number }) => {
        const { left, top } = root.getBoundingClientRect()
        const [x, y] = [(clientX - left) / SQUARE - GUTTER, (clientY - top) / SQUARE - 2]
        const index = colAt(snap, snap.left + x)
        return [Math.floor(y), index, index < 0 ? _overOf(x, 0) : _overOf(x, snap.wide), _overOf(y, Math.min(snap.tall, snap.rows.length))]
}

// @MEMO 画面に keyboard が出ている間、表示できる高さは keyboard の上に見えている行までにすること (keyboard は layout を変えず visualViewport だけを縮める)。header などの高さは持たず、table の今の位置から求める (位置は画面が動くたびに変わるので、画面の scroll でも fit を送る)
export const tallOf = (root: Element) => {
        const [view, tall] = [visualViewport, root.clientHeight]
        if (!view || innerHeight - view.height * view.scale < SQUARE) return tall
        return Math.min(tall, view.height, view.offsetTop + view.height - root.getBoundingClientRect().top)
}

export const letterOf = (index: number): string => (index < 0 ? '' : letterOf(Math.floor(index / _LETTERS) - 1) + String.fromCharCode(65 + (index % _LETTERS)))

export const textAt = ({ rows, head, held }: Snap, slot: number, name: string) => held[`${rows[slot]?.[0]}/${name}`]?.text ?? (head.includes(name) ? rows[slot]?.[head.indexOf(name) + 1] : '') ?? ''

// @MEMO まだ追加していない行と列 (snap.more) は描画する時だけ rows と cols に足すこと。追加は値を確定した時の 1 回の操作で行い、何も入力せずに選択を外せば何も残らない
export const grownOf = (snap: Snap): Snap => ({ ...snap, rows: snap.more.row ? [...snap.rows, snap.more.row] : snap.rows, cols: snap.more.col ? [...snap.cols, snap.more.col] : snap.cols })
