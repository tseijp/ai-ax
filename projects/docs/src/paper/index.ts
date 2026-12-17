import { AddEquation, BufferAttribute, BufferGeometry, CanvasTexture, CustomBlending, NoColorSpace, GLSL3, HalfFloatType, LinearFilter, LineSegments, Mesh, OneFactor, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RepeatWrapping, RGBAFormat, Scene, Sphere, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget } from 'three'
import { BATCH, INK, LAMP, LONG, PACE, PER, SIZE, SOAK, TOP } from './const'
import { DROP, FLAT, FLOW, PART, RAIN, SPOT, VIEW } from './glsl'

export const createPaper = (canvas: HTMLCanvasElement) => {
        const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false })
        const isFloat = !!renderer.getContext().getExtension('EXT_color_buffer_float')
        const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
        const sheet = new WebGLRenderTarget(SIZE, SIZE, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, depthBuffer: false })
        const page = new WebGLRenderTarget(2, 2, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false })
        const float = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false }
        let wetA = new WebGLRenderTarget(2, 2, float)
        let wetB = new WebGLRenderTarget(2, 2, float)
        const sheetOfInk = document.createElement('canvas')
        const pen = sheetOfInk.getContext('2d')!
        const stamp = new CanvasTexture(sheetOfInk)
        const total = isFloat ? Math.ceil((PER * SIZE * SIZE) / ((LONG[0] + LONG[1]) / 2) / BATCH) : 0
        const ids = new Float32Array(BATCH * 8)
        const strands = new BufferGeometry()
        const rain = { uBatch: { value: 0 }, uTop: { value: 0 } }
        const view = { uSheet: { value: sheet.texture }, uPage: { value: page.texture }, uView: { value: new Vector2(1, 1) }, uScroll: { value: 0 }, uScale: { value: 1 }, uDone: { value: 0 }, uLamp: { value: new Vector3(0, 1, 1) }, uDrift: { value: 0 }, uInlay: { value: 0 }, uInk: { value: wetA.texture }, uSlip: { value: 0 } }
        const flow = { uState: { value: wetA.texture }, uSheet: view.uSheet, uStamp: { value: stamp }, uGrid: { value: new Vector2(2, 2) }, uView: view.uView, uBase: { value: 0 }, uScale: view.uScale, uDone: view.uDone, uShift: { value: 0 }, uUse: { value: 0 } }
        const part = { uCur: { value: null as any }, uOld: { value: null as any }, uSheet: view.uSheet, uView: view.uView, uTexel: { value: new Vector2(1, 1) }, uScroll: view.uScroll, uScale: view.uScale, uDone: view.uDone, uAge: { value: 0 }, uFront: { value: 0 }, uCrop: { value: new Vector2(1, 1) }, uBox: { value: new Vector4(0, 0, 1, 1) }, uRect: { value: new Vector4() } }
        const shader = (vertexShader: string, fragmentShader: string, uniforms: any, more: any) => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...more })
        const add = { blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneFactor, transparent: true }
        const lines = new LineSegments(strands, shader(RAIN, DROP, rain, add))
        const rainScene = new Scene().add(lines)
        const viewScene = new Scene().add(new Mesh(new PlaneGeometry(2, 2), shader(FLAT, VIEW, view, {})))
        const partScene = new Scene().add(new Mesh(new PlaneGeometry(1, 1), shader(SPOT, PART, part, {})))
        const flowScene = new Scene().add(new Mesh(new PlaneGeometry(2, 2), shader(FLAT, FLOW, flow, {})))
        let laid = 0
        let last = ''
        let rest = 0
        let rows = 0
        let isMarked = false

        const seep = (shift: number) => {
                flow.uState.value = wetA.texture
                flow.uShift.value = shift
                renderer.setRenderTarget(wetB)
                renderer.render(flowScene, camera)
                const next = wetB
                wetB = wetA
                wetA = next
        }
        const pool = (scroll: number) => {
                const tall = view.uView.value.y / flow.uGrid.value.y
                const row = Math.floor(scroll / tall)
                const shift = row - rows
                const isIdle = rest <= 0 && shift === 0
                view.uSlip.value = (scroll - row * tall) / view.uView.value.y
                view.uInk.value = wetA.texture
                if (isIdle || !isFloat) return
                rows = row
                rest--
                flow.uBase.value = row * tall
                flow.uUse.value = isMarked ? 1 : 0
                if (isMarked) stamp.needsUpdate = true
                seep(shift)
                flow.uUse.value = 0
                for (let i = 1; i < INK.steps; i++) seep(0)
                if (isMarked) pen.clearRect(0, 0, sheetOfInk.width, sheetOfInk.height)
                isMarked = false
                view.uInk.value = wetA.texture
        }
        const mark = (x0: number, y0: number, x1: number, y1: number, size: number) => {
                const sx = sheetOfInk.width / view.uView.value.x
                const sy = sheetOfInk.height / view.uView.value.y
                const slip = view.uSlip.value * view.uView.value.y
                const far = Math.hypot(x1 - x0, y1 - y0)
                pen.fillStyle = 'rgba(255,0,0,0.7)'
                for (let i = 0; i <= far; i += Math.max(1, size / 2)) {
                        pen.beginPath()
                        pen.ellipse((x0 + ((x1 - x0) * i) / Math.max(far, 1)) * sx, (y0 + ((y1 - y0) * i) / Math.max(far, 1) + slip) * sy, size * sx, size * sy, 0, 0, Math.PI * 2)
                        pen.fill()
                }
                isMarked = true
                rest = INK.rest
        }

        const fall = () => {
                rain.uBatch.value = laid
                rain.uTop.value = Math.pow((laid + 0.5) / total, TOP)
                renderer.setRenderTarget(sheet)
                renderer.render(rainScene, camera)
                laid++
        }
        const lay = (item: any, now: number) => {
                const w = view.uView.value.x
                const h = view.uView.value.y
                part.uCur.value = item.cur
                part.uOld.value = item.old
                part.uAge.value = item.pace ?? (now - item.at) / SOAK.time
                part.uFront.value = item.pace === undefined ? 0 : 1
                part.uBox.value.set(item.box[0], item.box[1], item.box[2], item.box[3])
                part.uCrop.value.set(item.crop[0], item.crop[1])
                part.uTexel.value.set(item.crop[0] / Math.max(item.w, 1), item.crop[1] / Math.max(item.h, 1))
                part.uRect.value.set(item.x / w, 1 - (item.y + item.h) / h, item.w / w, item.h / h)
                renderer.render(partScene, camera)
        }
        const frame = (scroll: number, list: any[] | null, now: number) => {
                const isBusy = laid < total || rest > 0 || (!!list && list.some((item) => now - item.at < SOAK.time * 1.5))
                const key = [scroll, list ? list.length : -1, view.uView.value.x, view.uView.value.y].join(':')
                if (!isBusy && key === last) return
                last = key
                for (let i = 0; i < PACE && laid < total; i++) fall()
                const wide = view.uView.value.x
                view.uDone.value = total ? laid / total : 0
                view.uScroll.value = scroll
                view.uInlay.value = list ? 1 : 0
                view.uLamp.value.set(LAMP.x * wide, LAMP.gap * view.uView.value.y, LAMP.high * Math.max(wide, LAMP.wide * view.uView.value.y))
                view.uDrift.value = (1 - LAMP.pace) * scroll
                pool(scroll)
                renderer.setRenderTarget(page)
                renderer.setClearColor(0xffffff, 1)
                renderer.clear()
                for (const item of list ?? []) lay(item, now)
                renderer.setRenderTarget(null)
                renderer.render(viewScene, camera)
        }
        const size = () => {
                const ratio = Math.min(window.devicePixelRatio, 2)
                renderer.setPixelRatio(ratio)
                renderer.setSize(window.innerWidth, window.innerHeight, false)
                page.setSize(Math.round(window.innerWidth * ratio), Math.round(window.innerHeight * ratio))
                view.uView.value.set(window.innerWidth, window.innerHeight)
                view.uScale.value = ratio
                flow.uGrid.value.set(Math.ceil(window.innerWidth / INK.cell), Math.ceil(window.innerHeight / INK.cell))
                wetA.setSize(flow.uGrid.value.x, flow.uGrid.value.y)
                wetB.setSize(flow.uGrid.value.x, flow.uGrid.value.y)
                sheetOfInk.width = flow.uGrid.value.x
                sheetOfInk.height = flow.uGrid.value.y
                rows = Math.floor(view.uScroll.value / (window.innerHeight / flow.uGrid.value.y))
        }
        const dispose = () => {
                sheet.dispose()
                page.dispose()
                strands.dispose()
                renderer.dispose()
                renderer.forceContextLoss()
        }

        stamp.colorSpace = NoColorSpace
        stamp.generateMipmaps = false
        stamp.minFilter = LinearFilter
        for (let i = 0; i < ids.length; i++) ids[i] = i
        strands.setAttribute('position', new BufferAttribute(ids, 1))
        strands.boundingSphere = new Sphere(new Vector3(), 1)
        lines.frustumCulled = false
        renderer.autoClear = false
        renderer.setRenderTarget(sheet)
        renderer.setClearColor(0x000000, 0)
        renderer.clear()
        size()
        return { renderer, frame, mark, size, dispose }
}
