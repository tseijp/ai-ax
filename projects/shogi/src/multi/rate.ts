// @MEMO 内部レート。user へは表示せずマッチングにのみ使用し、昇級システムの仕様が決まり次第このファイルごと差し替える
// 1 局ごとに勝敗によらず必ず STEP 上がり、連勝中は上がり幅が連勝数ぶん増える。連敗は上がり幅に影響しない
let rate = 0
let streak = 0
const STEP = 8
export const rateOf = () => rate
export const record = (won: boolean) => {
        streak = won ? streak + 1 : 0
        rate += STEP * Math.max(1, streak)
}
