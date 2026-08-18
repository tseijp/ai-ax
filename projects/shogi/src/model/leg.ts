import { LatheGeometry, Vector2 } from 'three/webgpu'
import { BOARD_W, BOARD_D } from '../const'

const PROFILE = [
        [0, 0],
        [0.023, 0],
        [0.0255, 0.0045],
        [0.0235, 0.008],
        [0.015, 0.0115],
        [0.0185, 0.015],
        [0.022, 0.018],
        [0.0225, 0.021],
        [0, 0.021],
]

export const legGeometry = () => new LatheGeometry(PROFILE.map(([x, y]) => new Vector2(x, y)), 24)

export const legPositions = (): [number, number, number][] => {
        const x = BOARD_W / 2 - 0.048
        const z = BOARD_D / 2 - 0.048
        return [
                [x, 0, z],
                [-x, 0, z],
                [-x, 0, -z],
                [x, 0, -z],
        ]
}
