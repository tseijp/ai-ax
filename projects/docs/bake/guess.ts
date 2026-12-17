import { CELL, CHROMA, FLOOR, LUMA } from './const'

export const createGuess = (data: Uint8Array, w: number, h: number, rect: number[]) => {
        const out = new Uint8Array(data)
        const [x0, y0, x1, y1] = rect.map((v) => Math.round(v / CELL))
        for (let cy = y0; cy < Math.min(y1, Math.floor(h / CELL)); cy++)
                for (let cx = x0; cx < Math.min(x1, Math.floor(w / CELL)); cx++) {
                        let dark = 1
                        let vivid = 0
                        let light = 0
                        for (let py = 0; py < CELL; py++)
                                for (let px = 0; px < CELL; px++) {
                                        const i = ((cy * CELL + py) * w + cx * CELL + px) * 4
                                        const r = data[i] / 255
                                        const g = data[i + 1] / 255
                                        const b = data[i + 2] / 255
                                        const luma = 0.299 * r + 0.587 * g + 0.114 * b
                                        const chroma = Math.max(r, g, b) - Math.min(r, g, b)
                                        dark = Math.min(dark, luma)
                                        vivid = Math.max(vivid, chroma)
                                        if (chroma <= CHROMA) light = Math.max(light, luma)
                                }
                        const isInk = dark < LUMA || vivid > CHROMA
                        if (!isInk) continue
                        const tone = Math.round(255 * (light >= FLOOR ? light : 1))
                        for (let py = 0; py < CELL; py++) for (let px = 0; px < CELL; px++) out.fill(tone, ((cy * CELL + py) * w + cx * CELL + px) * 4, ((cy * CELL + py) * w + cx * CELL + px) * 4 + 3)
                }
        return out
}
