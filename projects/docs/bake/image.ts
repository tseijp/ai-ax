import sharp from 'sharp'

export const readImage = async (path: string) => {
        const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
        return { data: new Uint8Array(data), w: info.width, h: info.height }
}

export const writeImage = async (path: string, data: Uint8Array, w: number, h: number) => {
        const raw = { width: w, height: h, channels: 4 as const }
        await sharp(Buffer.from(data), { raw }).png({ compressionLevel: 9 }).toFile(path)
}
