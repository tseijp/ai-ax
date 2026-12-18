import { uniform } from 'three/tsl'
import { HalfFloatType, NearestFilter, RenderTarget, RepeatWrapping } from 'three/webgpu'
import { RATIO, TILE } from '../const'
import { DEPTH } from '../micro'
import { BAND, SPAN, SUBS } from './const'
import { fold } from './fold'
import { mean } from './mean'
import { createPace, createPass } from './pace'
import { sample } from './sample'
import { spread } from './spread'
import type { Shared } from '../types'
import type { Fold } from './types'

const createTarget = (size: number, count: number) => {
        const wrap = { wrapS: RepeatWrapping, wrapT: RepeatWrapping }
        return new RenderTarget(size, size, { count, type: HalfFloatType, depthBuffer: false, ...wrap })
}

const createShot = () => {
        const near = { minFilter: NearestFilter, magFilter: NearestFilter }
        return new RenderTarget(SPAN, BAND, { type: HalfFloatType, depthBuffer: false, ...near })
}

export const createSheet = (shared: Shared, seed: number): Fold => {
        const pace = createPace(shared.renderer)
        const shot = createShot()
        const first = createTarget(TILE, 2)
        const last = createTarget(TILE, 2)
        const part = createTarget(16, 1)
        const total = createTarget(1, 1)
        const sub = uniform(1)
        const passes = {
                sample: createPass(sample(pace.from, sub)),
                fold: createPass(fold(shot.texture, sub)),
                part: createPass(mean(first.textures[0], 12)),
                total: createPass(mean(part.texture, 8)),
                spread: createPass(spread(pace.from, first.textures, total.texture)),
        }
        const free = () => {
                const temps = [...Object.values(passes), shot, first, part, total]
                temps.forEach((temp) => temp.dispose())
                pace.clean()
        }
        const gather = () => {
                pace.draw(passes.sample, shot)
                pace.move(passes.fold, first)
        }
        const settle = () => pace.move(passes.spread, last)
        const refine = async (count: number) => {
                sub.value = count
                shot.setSize(SPAN * count, BAND * count)
                await pace.sweep(gather)
                pace.draw(passes.part, part)
                pace.draw(passes.total, total)
                await pace.sweep(settle, shared.wake)
        }
        const clean = () => {
                free()
                last.dispose()
        }
        const ready = refine(SUBS[0])
        const [relief, grain] = last.textures
        shared.renderer.initRenderTarget(first)
        shared.renderer.initRenderTarget(last)
        ready.then(() => refine(SUBS[1])).then(free)
        return { relief, grain, depth: DEPTH, ready, clean, get tile() { return (TILE * shared.size.ratio) / RATIO } }
}
