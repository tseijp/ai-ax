import { copyFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { OUT, PAIR, SHOTS } from './const'

const main = async () => {
        await mkdir(OUT, { recursive: true })
        for (const { name } of SHOTS) {
                await copyFile(resolve(PAIR, name + '.full.png'), resolve(OUT, name + '.png'))
                await copyFile(resolve(PAIR, name + '.part.png'), resolve(OUT, name + '.part.png'))
        }
}

main()
