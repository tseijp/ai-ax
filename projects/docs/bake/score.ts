import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'
import { MICRO } from '../src/paper/const'
import { SITE } from './const'
import { grade, NAMES, specOf, survey } from './trait'
import { CENTER, collect, createZoom } from './zoom'

const FULL = 512

const SHOTS = [
        { zoom: 100, name: 'denim1x100' },
        { zoom: 1000, name: 'denim1x1000' },
        { zoom: 2500, name: 'denim2x2500' },
]

const SEEDS = [
        [1024, 1024],
        [412, 318],
        [1650, 540],
        [600, 1580],
        [1490, 1460],
]

const CORNERS = [0, 2, 6, 8]

const APART = [
        [2, 5, 6, 7, 8],
        [0, 3, 6, 7, 8],
        [0, 1, 2, 5, 8],
        [0, 1, 2, 3, 6],
]

const ROUNDS = 12

const KEYS: any = { deep: [4, 80], bond: [0, 10], film: [-0.1, 0.7], lo: [6, 30], hi: [4, 60], thick: [0.12, 0.6], near: [80, 600], far: [100, 1400], curl: [0, 1.2], stiff: [0.4, 4], drape: [0.05, 0.9], groove: [0, 0.6], rim: [0, 0.6], wrinkle: [0, 0.8], crumple: [0, 0.5], web: [0, 0.12], dust: [0, 0.004], count: [0, 2500], tear: [-0.5, 0.1], cave: [0.03, 0.3], tone: [0.35, 0.62], glint: [0.12, 0.6], side: [0.1, 0.5] }

const pack = (p: any, base: any) => ({ ...base, wide: [p.lo, p.lo + p.hi], thick: p.thick, twist: [p.near, p.near + p.far], curl: p.curl, stiff: p.stiff, drape: p.drape, groove: p.groove, rim: p.rim, wrinkle: p.wrinkle, crumple: p.crumple, web: p.web, dust: p.dust, film: p.film, deep: p.deep, bond: p.bond, tear: p.tear, shade: [p.cave, p.tone, p.glint, p.side], fine: { ...base.fine, count: p.count } })

const open = (m: any) => ({ lo: m.wide[0], hi: m.wide[1] - m.wide[0], thick: m.thick, near: m.twist[0], far: m.twist[1] - m.twist[0], curl: m.curl, stiff: m.stiff, drape: m.drape, groove: m.groove, rim: m.rim, wrinkle: m.wrinkle, crumple: m.crumple, web: m.web, dust: m.dust, film: m.film, deep: m.deep, bond: m.bond, count: m.fine.count, tear: m.tear, cave: m.shade[0], tone: m.shade[1], glint: m.shade[2], side: m.shade[3] })

const round = (v: number) => Math.round(v * 1000) / 1000

const mean = (list: number[]) => list.reduce((a, v) => a + v, 0) / list.length

const micron = (zoom: number) => MICRO.field / zoom / (FULL / 2)

const shrink = (img: Float32Array) => {
        const half = FULL / 2
        const out = new Float32Array(half * half)
        for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) out[y * half + x] = (img[y * 2 * FULL + x * 2] + img[y * 2 * FULL + x * 2 + 1] + img[(y * 2 + 1) * FULL + x * 2] + img[(y * 2 + 1) * FULL + x * 2 + 1]) / 4
        return out
}

const marks = (tiles: any[], spec: any) => CORNERS.map((c) => grade(tiles[c], spec).score)

const main = async () => {
        const at = process.argv.find((arg) => arg.startsWith('--at='))
        const isFit = process.argv.includes('--fit')
        const count = process.argv.includes('--all') ? SEEDS.length : isFit ? 2 : 1
        const seeds = at ? [at.slice(5).split(',').map(Number)] : SEEDS.slice(0, count)
        const photos: any[] = []
        for (const { name } of SHOTS)
                photos.push(
                        survey(
                                shrink(
                                        Float32Array.from(
                                                await sharp(resolve(SITE, 'static/ref', name + '.jpg'))
                                                        .greyscale()
                                                        .resize(FULL, FULL)
                                                        .raw()
                                                        .toBuffer(),
                                                (v) => v / 255,
                                        ),
                                ),
                                FULL / 2,
                        ),
                )
        const specs = photos.map(specOf)
        const fields = seeds.map((seed) => {
                const spot = [seed[0] - CENTER[0], seed[1] - CENTER[1]]
                return { spot, fibers: collect(SHOTS[0].zoom, MICRO.grain, MICRO.field, spot) }
        })
        const judge = (m: any) => {
                const items = SHOTS.map(({ zoom, name }, i) => {
                        const views = fields.map(({ spot, fibers }) => createZoom(zoom, FULL, fibers, m, spot).view)
                        const tiles = views.map((view) => survey(shrink(view), FULL / 2))
                        const each = tiles.map((list) => mean(marks(list, specs[i])))
                        return { zoom, name, view: views[0], tiles: tiles.flat(), each, score: mean(each) }
                })
                return { items, total: mean(items.map((item) => item.score)) }
        }
        let state = 51
        const rand = () => {
                state = (Math.imul(state, 1664525) + 1013904223) >>> 0
                return state / 4294967296
        }
        let best = open(MICRO)
        let top = judge(pack(best, MICRO))
        const trail = [Math.round(top.total * 10) / 10]
        for (let turn = 0; isFit && turn < ROUNDS; turn++) {
                const next: any = { ...best }
                for (const key in KEYS) next[key] = Math.min(KEYS[key][1], Math.max(KEYS[key][0], best[key] + (rand() * 2 - 1) * 0.4 * Math.exp(-turn / 20) * (KEYS[key][1] - KEYS[key][0]) * (rand() < 0.35 ? 1 : 0)))
                const got = judge(pack(next, MICRO))
                if (got.total > top.total) best = next
                if (got.total > top.total) top = got
                trail.push(Math.round(top.total * 10) / 10)
        }
        await mkdir(resolve(SITE, 'static/res'), { recursive: true })
        for (const item of top.items) {
                const png = Buffer.from(Uint8Array.from(item.view, (v) => Math.round(255 * Math.min(1, Math.max(0, v)))))
                await sharp(png, { raw: { width: FULL, height: FULL, channels: 1 } })
                        .png()
                        .toFile(resolve(SITE, 'static/res', item.name + '.png'))
        }
        const report: any = { 座標: seeds, 写真: {}, 別倍率の写真: {}, 再現: { 合計: Math.round(top.total), 経過: trail }, 性質: {} }
        SHOTS.forEach(({ zoom }, i) => {
                const self = CORNERS.map((c, n) => grade(photos[i][c], specOf(APART[n].map((k) => photos[i][k]))).score)
                const made = specOf(top.items[i].tiles)
                const got = top.items[i].tiles.map((tile: any) => grade(tile, specs[i]).points)
                report.写真['x' + zoom] = { 点: Math.round(mean(self)), 場所ごと: self.map(Math.round) }
                report.別倍率の写真['x' + zoom + 'の基準'] = Object.fromEntries(SHOTS.map((shot, k) => ['x' + shot.zoom, Math.round(mean(marks(photos[k], specs[i])))]))
                report.再現['x' + zoom] = { 点: Math.round(top.items[i].score), 座標ごと: top.items[i].each.map(Math.round) }
                report.性質['x' + zoom] = Object.fromEntries(Object.keys(NAMES).map((key) => [NAMES[key], { 写真: round(specs[i][key][0]), 写真の中の揺れ: round(specs[i][key][1]), 再現: round(made[key][0]), 点: Math.round(mean(got.map((points: any) => points[key]))) }]))
        })
        const matter = { pore: round(specs[1].slit[0] * micron(1000)), open: round(specs[0].dark[0]), band: round(2 ** specs[0].wide[0] * micron(100)), align: round(specs[0].flow[0]) }
        await writeFile(resolve(SITE, 'static/res/score.json'), JSON.stringify(report, null, 8) + '\n')
        await writeFile(resolve(SITE, 'src/paper/matter.json'), JSON.stringify(matter, null, 8) + '\n')
        if (isFit) await writeFile(resolve(SITE, 'src/paper/micro.json'), JSON.stringify(pack(best, MICRO), null, 8) + '\n')
}

main()
