export const watchDeselect = (picked: () => boolean, clear: () => void): (() => void) => {
        let pressed: Element | null = null
        const onDown = (e: PointerEvent) => {
                pressed = e.target as Element | null
                if (!picked()) return
                if (pressed?.closest?.('[data-keep-select]')) return
                clear()
        }
        const onClick = (e: MouseEvent) => {
                if (!pressed || pressed.isConnected) return
                e.stopPropagation()
                e.preventDefault()
        }
        document.addEventListener('pointerdown', onDown, true)
        document.addEventListener('click', onClick, true)
        return () => {
                document.removeEventListener('pointerdown', onDown, true)
                document.removeEventListener('click', onClick, true)
        }
}
