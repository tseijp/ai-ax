import { loadPaper } from './load'
import type { Stage, StageOptions } from '../paper/stage/types'
import type { Engine, EngineEvents } from './types'

export const createEngine = ({ onOpen, onShut }: EngineEvents): Engine => {
        let paper: Stage | null = null
        let win: HTMLElement | null = null
        let run = 0

        const open = (id: number) => {
                if (id !== run || !paper) return
                onOpen(paper)
                document.documentElement.dataset.paper = paper.isLive ? 'live' : 'flat'
        }

        const skip = (why: unknown) => {
                document.documentElement.dataset.paper = 'none'
                document.documentElement.dataset.lost = String(why)
        }

        const lose = (id: number, why: string) => {
                if (id !== run) return
                onShut()
                paper = null
                skip(why)
        }

        const start = ({ createPaper }: typeof import('../paper'), root: HTMLElement, id: number) => {
                if (id !== run) return
                const options: StageOptions = { root, onLost: (why) => lose(id, why) }
                paper = createPaper(options)
                paper.host(win)
                paper.ready.then(() => open(id))
        }

        const shut = () => {
                run++
                onShut()
                paper?.clean()
                paper = null
                delete document.documentElement.dataset.paper
                delete document.documentElement.dataset.lost
        }

        const boot = (root: HTMLElement) => {
                const id = ++run
                loadPaper().then((engine) => start(engine, root, id), skip)
                return shut
        }

        const host = (el: HTMLElement | null) => {
                win = el
                paper?.host(el)
        }

        const scroll = (top: number) => !!paper?.scroll(top)

        const resize = () => paper?.resize()

        return { boot, host, scroll, resize }
}
