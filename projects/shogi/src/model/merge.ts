import { BufferAttribute, BufferGeometry } from 'three/webgpu'

export const createGeometry = (position: number[], uv: number[], normal?: number[], index?: number[]) => {
        const geometry = new BufferGeometry()
        geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
        geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
        if (normal) geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3))
        if (!normal) geometry.computeVertexNormals()
        if (index) geometry.setIndex(index)
        return geometry
}

export const mergeGeometries = (geometries: BufferGeometry[]) => {
        const items = geometries.map((g) => (g.index ? g.toNonIndexed() : g))
        let total = 0
        for (const g of items) total += g.attributes.position.count
        const position = new Float32Array(total * 3)
        const normal = new Float32Array(total * 3)
        const uv = new Float32Array(total * 2)
        let offset = 0
        for (const g of items) {
                position.set(g.attributes.position.array as any, offset * 3)
                normal.set(g.attributes.normal.array as any, offset * 3)
                if (g.attributes.uv) uv.set(g.attributes.uv.array as any, offset * 2)
                offset += g.attributes.position.count
        }
        const merged = new BufferGeometry()
        merged.setAttribute('position', new BufferAttribute(position, 3))
        merged.setAttribute('normal', new BufferAttribute(normal, 3))
        merged.setAttribute('uv', new BufferAttribute(uv, 2))
        return merged
}
