const shield = (e: Event) => {
        return new Proxy(e, {
                get: (event: any, key) => {
                        if (key === 'cancelable') return false
                        const value = event[key]
                        return typeof value === 'function' ? value.bind(event) : value
                },
        })
}

export const createGuard = () => {
        const hooks = new Map<string, (e: Event) => void>()
        const addEventListener = (type: string, hook: (e: Event) => void) => {
                const wrap = (e: Event) => hook(shield(e))
                hooks.set(type, wrap)
                window.addEventListener(type, wrap, { passive: true })
        }
        const removeEventListener = (type: string) => {
                window.removeEventListener(type, hooks.get(type) as (e: Event) => void)
                hooks.delete(type)
        }
        return { addEventListener, removeEventListener }
}
