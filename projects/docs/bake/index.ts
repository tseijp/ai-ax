import sharp from 'sharp'
import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const SERVICES = ['folder', 'designer', 'planner', 'player', 'recorder', 'reporter']

const COVER = 'folder'

const HOME = join(__dirname, '..', '..', '..', '..')

const SHOT = join(__dirname, '..', 'static', 'shot')

const namesOf = (service: string) => [service, `${service}2`]

const sourceOf = (service: string, name: string) => join(HOME, service, 'public', `${name}.png`)

const bakeShot = (service: string, name: string) =>
        sharp(sourceOf(service, name)).webp({ lossless: true, effort: 6 }).toFile(join(SHOT, `${name}.webp`))

mkdirSync(SHOT, { recursive: true })
copyFileSync(sourceOf(COVER, COVER), join(SHOT, `${COVER}.png`))
Promise.all(SERVICES.flatMap((service) => namesOf(service).map((name) => bakeShot(service, name))))
