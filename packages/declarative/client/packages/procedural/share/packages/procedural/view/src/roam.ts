const _FIELD = 'input:not([aria-hidden=true]), textarea, select, [contenteditable=true]'

export const roam = (menu: HTMLElement | null, e: KeyboardEvent) => {
        const all = [...(menu?.querySelectorAll<HTMLElement>('button:not(:disabled)') ?? [])]
        const [at, by] = [all.findIndex((it) => it === document.activeElement), { ArrowDown: 1, ArrowUp: -1 }[e.key] ?? 0]
        const isElse = e.isComposing || e.defaultPrevented || !!(e.target as HTMLElement).closest?.(_FIELD) || all.length === 0
        const isTaken = !isElse && (by !== 0 || (at >= 0 && /^(Enter| )$/.test(e.key)))
        if (isTaken) e.stopPropagation()
        if (!isTaken || !by) return
        e.preventDefault()
        all.at(at < 0 ? Math.min(by, 0) : (at + by) % all.length)?.focus({ preventScroll: false })
}
