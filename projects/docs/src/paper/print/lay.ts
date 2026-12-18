import { If, Loop, mix, step, vec4 } from 'three/tsl'
import { JOBS } from '../const'
import { gap, slack, swath } from './head'
import type { Jobs } from './types'

const FORTH = vec4(2, 1, 0, 3)

const BACK = vec4(1, 2, 3, 0)

const isIn = (paper: any, box: any) => {
        const isAcross = paper.x.greaterThanEqual(box.x).and(paper.x.lessThan(box.z))
        const isDown = paper.y.greaterThanEqual(box.y).and(paper.y.lessThan(box.w))
        return isAcross.and(isDown)
}

const find = (jobs: Jobs, paper: any) => {
        const rect = vec4(0, 0, 1, 1).toVar()
        const state = vec4(1, 1, 0, 1).toVar()
        Loop(JOBS, ({ i }: any) => {
                const box = jobs.rect.element(i)
                If(isIn(paper, box), () => {
                        rect.assign(box)
                        state.assign(jobs.state.element(i))
                })
        })
        return { rect, state }
}

export const lay = (jobs: Jobs, unit: any, paper: any) => {
        const { rect, state } = find(jobs, paper)
        const size = rect.zw.sub(rect.xy).sub(2)
        const local = paper.sub(rect.xy).sub(1)
        const band = unit.mul(swath)
        const rows = size.y.div(band).sub(slack).ceil().max(1)
        const row = local.y.div(band).floor().clamp(0, rows.sub(1))
        const back = row.mod(2)
        const run = size.x.add(unit.mul(3 * gap + 1))
        const x = mix(local.x, size.x.sub(local.x), back)
        const done = state.x.mul(rows).sub(row)
        const lead = mix(FORTH, BACK, back).mul(unit).mul(gap).add(x)
        const laid = done.mul(run).sub(lead).add(0.5).clamp(0, 1)
        const turn = row.add(x.add(unit.mul(1.5 * gap)).div(run))
        const span = state.x.sub(state.y).mul(rows).max(0.001)
        const fresh = turn.sub(state.y.mul(rows)).div(span).clamp(0, 1).mul(state.z)
        const wet = fresh.mul(step(turn, state.x.mul(rows)))
        return { laid: laid.max(state.w).toVar(), wet: wet.toVar() }
}
