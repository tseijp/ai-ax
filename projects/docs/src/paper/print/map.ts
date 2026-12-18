import { Fn, If, mix, smoothstep, step, texture, uniform, vec2, vec3, vec4 } from 'three/tsl'
import { MICRON } from '../const'
import { lens } from '../stage/lens'
import { DETAIL, HOLD, RULING, SPREAD } from './const'
import { lay } from './lay'
import { pass, separate } from './tone'
import { support } from './under'
import type { Shared, Sheet } from '../types'
import type { Host, Jobs, Screen } from './types'

const LUMA = vec3(0.2126, 0.7152, 0.0722)

const tone = (colour: any) => colour.dot(LUMA).sqrt().oneMinus()

const read = (host: Host, at: any) => texture(host.map, at.div(host.span)).level(0).rgb.toVar()

export const createMap = (shared: Shared, sheet: Sheet, host: Host, jobs: Jobs, screen: Screen) => {
        const tile = uniform(sheet.tile)
        const unit = uniform(shared.size.ratio)
        const fit = () => {
                tile.value = sheet.tile
                unit.value = shared.size.ratio
        }
        const node = Fn(() => {
                const spot = lens
                const paper = spot.add(vec2(0, shared.scroll)).toVar()
                const at = spot.add(vec2(0, shared.scroll.sub(host.lock).add(0.5).floor())).toVar()
                const here = read(host, at)
                const east = read(host, at.add(vec2(1, 0)))
                const west = read(host, at.sub(vec2(1, 0)))
                const south = read(host, at.add(vec2(0, 1)))
                const north = read(host, at.sub(vec2(0, 1)))
                const side = vec4(tone(east), tone(west), tone(south), tone(north)).toVar()
                const rise = side.sub(tone(here)).abs()
                const jump = rise.x.max(rise.y).max(rise.z).max(rise.w).mul(screen.period).toVar()
                const detail = smoothstep(DETAIL[0], DETAIL[1], jump).toVar()
                const slope = vec2(side.x.sub(side.y), side.z.sub(side.w))
                const way = slope.div(slope.length().max(0.0001)).toVar()
                const uv = paper.div(tile)
                const relief = texture(sheet.relief, uv).level(0).toVar()
                const grain = texture(sheet.grain, uv).level(0).toVar()
                const { laid, wet } = lay(jobs, unit, paper)
                const sink = relief.b.mul(wet.oneMinus()).sqrt().toVar()
                const twice = vec2(way.x.mul(way.x).sub(way.y.mul(way.y)), way.x.mul(way.y).mul(2))
                const pull = twice.dot(grain.rg).add(1)
                const move = way.abs().mul(sink).mul(pull).mul(unit).mul(SPREAD / MICRON)
                const aimX = mix(west, east, step(0, way.x)).sub(here).mul(move.x)
                const aimY = mix(north, south, step(0, way.y)).sub(here).mul(move.y)
                const isPage = step(0, at.y).mul(step(at.y, host.span.y))
                const aim = mix(vec3(1), here.add(aimX).add(aimY).clamp(0, 1), isPage).toVar()
                const out = vec4(0).toVar()
                If(aim.r.min(aim.g).min(aim.b).lessThan(0.998).or(jump.greaterThan(0.001)), () => {
                        const ink = separate(aim, detail)
                        const edge = ink.min(ink.oneMinus()).mul(Math.PI).sqrt().mul(2)
                        const area = ink.add(edge.mul(sink).mul(SPREAD / RULING)).min(1)
                        const cover = screen.dots(paper, area, detail.oneMinus()).mul(laid)
                        const under = support([here, east, west, south, north], unit, laid)
                        const through = pass(vec4(cover.xyz.add(under).min(1), cover.w)).toVar()
                        const density = through.max(0.0001).log().negate().mul(sink.mul(HOLD).oneMinus())
                        out.assign(vec4(density, wet.mul(through.dot(LUMA).oneMinus())))
                })
                return out
        })
        return { node: node(), fit }
}
