export const isDrawable = () => {
        if (typeof document === 'undefined') return false
        const canvas = document.createElement('canvas') as any
        const isPaint = typeof canvas.requestPaint === 'function'
        const isDraw = typeof (CanvasRenderingContext2D.prototype as any).drawElementImage === 'function'
        if (!isPaint || !isDraw) return false
        canvas.setAttribute('content', 'drawable')
        return canvas.content === 'drawable'
}
