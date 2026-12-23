import { frameOf, shownOf } from '@ai-ax/share'
import { floorOf, widthOf } from '@ai-ax/client-ui-slide-share'

// @MEMO isFixed のときは page の幅を枠の幅 (room) で変えないこと。k 列が想定する幅で固定して縮尺だけを変える (幅を room に合わせると、window の幅で preview の layout が変わる)
export const sheetOf = (cols: number, room: number, isFixed = false): [wide: number, zoom: number] => {
        const floor = isFixed ? Math.max(frameOf(3), frameOf(cols)) : floorOf(cols)
        return [isFixed ? floor : widthOf(cols, room), room > 0 && room < floor ? room / floor : 1]
}

export const lanesOf = (count: number, width: number, min: number, gap: number): [lanes: number, wide: number] => {
        const lanes = Math.max(1, Math.min(count, min ? Math.floor((width + gap) / (min + gap)) : shownOf(width)))
        return [lanes, Math.max(0, (width - gap * (lanes - 1)) / lanes)]
}
