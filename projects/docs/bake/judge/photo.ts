import { join } from 'path'
import sharp from 'sharp'

const ROOT = join(__dirname, '..', '..', 'static')

export const photo = async (name: string) => new Uint8Array(await sharp(join(ROOT, 'ref', name + '.jpg')).greyscale().raw().toBuffer())

export const save = (name: string, gray: Uint8Array, size: number) => sharp(Buffer.from(gray), { raw: { width: size, height: size, channels: 1 } }).png().toFile(join(ROOT, 'res', name + '.png'))

export const RES = join(ROOT, 'res')
