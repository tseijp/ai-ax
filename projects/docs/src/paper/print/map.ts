import { Fn, If, fwidth, mix, smoothstep, step, texture, uniform, vec2, vec3, vec4 } from 'three/tsl'
import { MICRON } from '../const'
import { lens, shrink } from '../stage/lens'
import { DETAIL, FEATHER, HOLD, RULING, SPREAD } from './const'
import { lay } from './lay'
import { pass, separate } from './tone'
import { support } from './under'
import type { Ground, Shared, Sheet } from '../types'
import type { Host, Jobs, Screen } from './types'

const LUMA = vec3(0.2126, 0.7152, 0.0722)

const tone = (colour: any) => colour.dot(LUMA).sqrt().oneMinus()

const pale = (colour: any) => colour.r.min(colour.g).min(colour.b)

const read = (host: Host, at: any) => texture(host.map, at.div(host.span)).level(0).rgb.toVar()

export const createMap = (shared: Shared, sheet: Sheet, host: Host, jobs: Jobs, screen: Screen) => {
        const tile = uniform(sheet.tile)
        const unit = uniform(shared.size.ratio)
        const fit = () => {
                tile.value = sheet.tile
                unit.value = shared.size.ratio
        }
        const near = (ground: Ground | null) =>
                Fn(() => {
                        const focus = shrink.mul(shrink).oneMinus()
                        const wick = ground
                                ? ground.fibre
                                          .mul(ground.draw.sub(0.5))
                                          .mul(focus)
                                          .mul(unit)
                                          .mul((2 * FEATHER) / MICRON)
                                : vec2(0)
                        const spot = lens.add(wick)
                        const paper = spot.add(vec2(0, shared.scroll)).toVar()
                        const at = spot.add(vec2(0, shared.scroll.sub(host.lock).add(0.5).floor())).toVar()
                        const core = read(host, at)
                        const east = read(host, at.add(vec2(1, 0)))
                        const west = read(host, at.sub(vec2(1, 0)))
                        const south = read(host, at.add(vec2(0, 1)))
                        const north = read(host, at.sub(vec2(0, 1)))
                        const out = vec4(0).toVar()
                        const edge = (gain: any) => {
                                const low = core.min(east).min(west).min(south).min(north)
                                const high = core.max(east).max(west).max(south).max(north)
                                const round = core.mul(0.6).add(east.add(west).add(south).add(north).mul(0.1))
                                const part = round.sub(low).div(high.sub(low).max(1e-4)).sub(gain).toVar()
                                const sharp = part.sub(0.5).div(fwidth(part).max(1e-4)).add(0.5).saturate()
                                return mix(low, high, sharp)
                        }
                        const print = () => {
                                const side = vec4(tone(east), tone(west), tone(south), tone(north)).toVar()
                                const rise = side.sub(tone(core)).abs()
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
                                const gain = sink
                                        .mul(twice.dot(grain.rg).add(1))
                                        .mul(unit)
                                        .mul(SPREAD / MICRON)
                                        .toVar()
                                const firm = ground ? detail.mul(focus) : 0
                                const here = ground ? mix(core, edge(gain), firm).toVar() : core
                                const move = way
                                        .abs()
                                        .mul(gain)
                                        .mul(ground ? firm.oneMinus() : 1)
                                const aimX = mix(west, east, step(0, way.x)).sub(here).mul(move.x)
                                const aimY = mix(north, south, step(0, way.y)).sub(here).mul(move.y)
                                const isPage = step(0, at.y).mul(step(at.y, host.span.y))
                                const aim = mix(vec3(1), here.add(aimX).add(aimY).clamp(0, 1), isPage).toVar()
                                const stamp = () => {
                                        const ink = separate(aim, detail)
                                        const edge = ink.min(ink.oneMinus()).mul(Math.PI).sqrt().mul(2)
                                        const area = ink.add(edge.mul(sink).mul(SPREAD / RULING)).min(1)
                                        const spread = (ground ? screen.spots : screen.dots)(paper, area, detail.oneMinus().mul(ground ? focus : 1))
                                        const cover = spread.mul(laid)
                                        const under = support([here, east, west, south, north], unit, laid)
                                        const through = pass(vec4(cover.xyz.add(under).min(1), cover.w)).toVar()
                                        const density = through.max(0.0001).log().negate().mul(sink.mul(HOLD).oneMinus())
                                        out.assign(vec4(density, wet.mul(through.dot(LUMA).oneMinus())))
                                }
                                if (ground) return stamp()
                                If(pale(aim).lessThan(0.998).or(jump.greaterThan(0.001)), stamp)
                        }
                        if (ground) print()
                        if (!ground) If(pale(core).min(pale(east)).min(pale(west)).min(pale(south)).min(pale(north)).lessThan(0.9999), print)
                        return out
                })()
        return { node: near(null), near, fit }
}
