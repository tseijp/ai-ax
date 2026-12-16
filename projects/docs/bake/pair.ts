import { copyFile, mkdir, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { PAIR, SHOTS, sourceOf } from './const'
import { createGuess } from './guess'
import { readImage, writeImage } from './image'

const isForced = process.argv.includes('--force')

const setup = async ({ name, rect }: { name: string; rect: number[] }) => {
        const full = resolve(PAIR, name + '.full.png')
        const part = resolve(PAIR, name + '.part.png')
        await copyFile(sourceOf(name), full)
        const isKept =
                !isForced &&
                (await stat(part).then(
                        () => true,
                        () => false,
                ))
        if (isKept) return
        const img = await readImage(full)
        await writeImage(part, createGuess(img.data, img.w, img.h, rect), img.w, img.h)
}

const main = async () => {
        await mkdir(PAIR, { recursive: true })
        for (const item of SHOTS) await setup(item)
}

main()
