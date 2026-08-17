import { PlaneGeometry } from 'three/webgpu'
import { FLOOR_SIZE } from '../const'

export const floorGeometry = () => {
        const geometry = new PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE, 1, 1)
        geometry.rotateX(-Math.PI / 2)
        return geometry
}
