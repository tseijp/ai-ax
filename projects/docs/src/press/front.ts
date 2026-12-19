import gsap from 'gsap'
import { LINE, LONG, SHORT, SPEED } from './const'
import type { Block, Front } from './types'

export const createFront = (blocks: Block[]): Front => {
        const state = { line: 0, goal: 0, reach: 0 }

        const step = () => blocks.forEach((block) => block.move(state.line))

        const aim = (win: HTMLElement, base: number) => {
                const view = win.clientHeight
                const rest = win.scrollHeight - view - win.scrollTop
                const edge = Math.min(rest, win.scrollTop)
                const lift = Math.min(1, Math.max(0, 1 - edge / (view * 0.5)))
                const goal = Math.max(state.reach, base, win.scrollTop + view * (LINE + (1 - LINE) * lift))
                if (goal <= state.goal) return
                const duration = Math.min(LONG, Math.max(SHORT, (goal - state.line) / SPEED))
                state.goal = goal
                gsap.to(state, { line: goal, duration, ease: 'none', overwrite: true, onUpdate: step })
        }

        const jump = (line: number) => {
                gsap.killTweensOf(state)
                state.line = state.goal = line
                state.reach = 0
        }

        const seek = (target: Node) => {
                const block = blocks.find((item) => item.el.contains(target))
                if (block) state.reach = Math.max(state.reach, block.getBottom())
        }

        const stop = () => gsap.killTweensOf(state)

        return { step, aim, jump, seek, stop }
}
