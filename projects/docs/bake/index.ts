import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SERVICES = ['folder', 'designer', 'planner', 'player', 'recorder', 'reporter']

const HOME = join(__dirname, '..', '..', '..', '..')

const PAIR = join(__dirname, 'pair')

const SHOT = join(__dirname, '..', 'static', 'shot')

const LIST = join(__dirname, '..', 'src', 'tag', 'shot.json')

const namesOf = (service: string) => [service, `${service}2`]

const bakeShot = (service: string, name: string) => {
        const part = join(PAIR, `${name}.part.png`)
        const isPair = existsSync(part)
        copyFileSync(join(HOME, service, 'public', `${name}.png`), join(SHOT, `${name}.png`))
        if (isPair) copyFileSync(part, join(SHOT, `${name}.part.png`))
        return [name, { isPair }]
}

const bakeService = (service: string) => namesOf(service).map((name) => bakeShot(service, name))

mkdirSync(SHOT, { recursive: true })
writeFileSync(LIST, JSON.stringify(Object.fromEntries(SERVICES.flatMap(bakeService)), null, 8) + '\n')
