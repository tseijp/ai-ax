import { floatOf } from './float.ts'
import { sideOf } from './side.ts'
import { createSpot } from './spot.ts'

// @MEMO createFloat は toolbar の位置 [x, y, 下に出すか, 最大幅] (画面の px。隠すときは null) を持つ closure (react も jsx も使わない)。measure は必ず settled (0.5px の許容つきの比較) を通してから値を書き換える。計測値をそのまま === で比べないこと (drag 中に無限 loop になり "Maximum update depth exceeded" で落ちる。理由は place の settled の @MEMO)。位置の計測に requestAnimationFrame を絶対に使わないこと。描画後 (measure) / scroll / resize / 入力の大きさと style の変化 (mount が登録する ResizeObserver / MutationObserver) のときだけ測る
export const createFloat = (id: string, gap: number, band: number) => createSpot(() => floatOf(id, gap, band))

// @MEMO createSide は section の左右の chip の位置 [x, y] を持つ closure (react も jsx も使わない)。位置の計測に requestAnimationFrame を絶対に使わないこと。毎 frame 回る loop は置かず、描画後 (measure) / scroll / resize / section の大きさと style の変化 (mount が登録する ResizeObserver / MutationObserver) のときだけ sideOf で測る。sideOf の値は整数で chip 自身の位置に左右されないので、比較は === でよい
export const createSide = (id: string, edge: string, gap: number) => createSpot(() => sideOf(id, edge, gap))
