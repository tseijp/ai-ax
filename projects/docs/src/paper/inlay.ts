import { ExternalTexture } from 'three'

export const canInlay = () => {
        const isPaint = typeof (HTMLCanvasElement.prototype as any).requestPaint === 'function'
        const isTexel = typeof (WebGL2RenderingContext.prototype as any).texElementSubImage2D === 'function'
        return isPaint && isTexel
}

export const createInlay = (renderer: any, canvas: any) => {
        const gl = renderer.getContext()
        const items = new Map<Element, any>()
        const wrap = () => {
                const raw = gl.createTexture()
                gl.bindTexture(gl.TEXTURE_2D, raw)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
                return new ExternalTexture(raw)
        }
        const blank = wrap()
        const free = (texture: any) => {
                if (!texture || texture === blank) return
                gl.deleteTexture(texture.sourceTexture)
        }
        const take = (el: Element, now: number) => {
                const prev = items.get(el)
                const size = canvas.getElementImageDefaultSize(el)
                const cur = wrap()
                free(prev?.old)
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
                gl.bindTexture(gl.TEXTURE_2D, cur.sourceTexture)
                const wide = Math.ceil(size.width) + 1
                const tall = Math.ceil(size.height) + 1
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wide, tall, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
                gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, el)
                items.set(el, { cur, old: prev?.cur ?? blank, at: now, crop: [size.width / wide, size.height / tall] })
        }
        const drop = (el: Element) => {
                const item = items.get(el)
                free(item?.cur)
                free(item?.old)
                items.delete(el)
        }
        const paint = (wanted: Set<Element>, changed: Element[], now: number) => {
                for (const el of changed) if (items.has(el)) wanted.add(el)
                for (const el of wanted) take(el, now)
                wanted.clear()
                renderer.resetState()
        }
        return { items, paint, drop }
}
