const NAMES = ['scroll', 'wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel']

const OPTIONS = { passive: true }

const QUIET = 200

export const waitRest = (el: HTMLElement | null) =>
        new Promise<void>((done) => {
                let id = 0
                let fingers = 0
                const end = () => {
                        NAMES.forEach((name) => el?.removeEventListener(name, wait))
                        done()
                }
                const wait = (event?: any) => {
                        fingers = event?.touches ? event.touches.length : fingers
                        clearTimeout(id)
                        if (!fingers) id = setTimeout(end, QUIET) as unknown as number
                }
                NAMES.forEach((name) => el?.addEventListener(name, wait, OPTIONS))
                wait()
        })
