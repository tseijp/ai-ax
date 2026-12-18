// import Stats from "three/examples/jsm/libs/stats.module.js"
// var stats = new Stats()
// stats.showPanel(0) // 0: fps, 1: ms, 2: mb, 3+: custom
// document.body.appendChild(stats.dom)

const STALL = 0.1

export const createLoop = (tick: (dt: number, now: number) => boolean) => {
        let id = 0
        let last = 0
        const wake = () => {
                id ||= requestAnimationFrame(frame)
        }
        const frame = (now: number) => {
                // stats.end()
        	// stats.begin()
                const dt = last ? Math.min((now - last) / 1000, STALL) : 1 / 60
                id = 0
                last = now
                if (tick(dt, now / 1000)) return wake()
                if (!id) last = 0
        }
        const stop = () => {
                cancelAnimationFrame(id)
                id = 0
        }
        return { wake, stop }
}
