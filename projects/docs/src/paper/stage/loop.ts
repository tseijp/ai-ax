const STALL = 0.1

export const createLoop = (tick: (dt: number, now: number) => boolean) => {
        let id = 0
        let last = 0
        const wake = () => {
                id ||= requestAnimationFrame(frame)
        }
        const frame = (now: number) => {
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
