export interface Lock {
        hold: (names: string[]) => Promise<any>
        free: () => void
}

export const createLocks = () => {
        const _tails = new Map<string, Promise<any>>()
        return (): Lock => {
                let _open: (() => void) | null = null
                const hold = (names: string[]) => {
                        if (_open) return Promise.resolve()
                        const waits = names.map((name) => _tails.get(name))
                        const gate = new Promise<void>((done) => (_open = done))
                        names.forEach((name) => _tails.set(name, gate))
                        return Promise.all(waits)
                }
                const free = () => {
                        _open?.()
                        _open = null
                }
                return { hold, free }
        }
}
