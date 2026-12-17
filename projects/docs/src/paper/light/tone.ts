import { interleavedGradientNoise, sRGBTransferOETF, screenCoordinate, vec3, vec4 } from 'three/tsl'

const SHIFTS = [0, 31, 67]

const readNoise = () => {
        const flat = vec3(...SHIFTS.map((shift) => interleavedGradientNoise(screenCoordinate.add(shift))))
        const side = flat.mul(2).sub(1)
        return side.sign().mul(side.abs().oneMinus().sqrt().oneMinus())
}

export const encode = (color: any) => vec4(sRGBTransferOETF(color.max(0)).add(readNoise().div(255)), 1)
