export const clampRight = (el: HTMLElement | null): (() => void) => {
        if (!el) return () => {}
        const fit = () => {
                el.style.left = ''
                el.style.right = ''
                const over = el.getBoundingClientRect().right - (window.innerWidth - 8)
                if (over <= 0) return
                el.style.left = `${el.offsetLeft - over}px`
                el.style.right = 'auto'
        }
        fit()
        window.addEventListener('resize', fit)
        return () => window.removeEventListener('resize', fit)
}
