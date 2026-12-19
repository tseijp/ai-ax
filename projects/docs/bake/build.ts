import { spawnSync } from 'node:child_process'
import { DEFAULT, LOCALES } from '../locales'

// 1 process だと locale ごとに memory が積み上がるため、SIZE 個ずつに分ける
const SIZE = 12

const ARGS = process.argv.slice(2)

const toFlags = (keys: string[]) => keys.flatMap((key) => ['--locale', key])

const run = (flags: string[]) => spawnSync('docusaurus', ['build', ...flags, ...ARGS], { stdio: 'inherit' }).status === 0

// locale 1 つの組は build/ の直下に出てしまうため、均等に割る
const split = (keys: string[]) => {
        const count = Math.ceil(keys.length / SIZE)
        return Array.from({ length: count }, (_, i) => keys.filter((_, j) => j % count === i))
}

const build = () => {
        const isPick = ARGS.some((arg) => arg.startsWith('--locale'))
        if (isPick) return run([])
        const keys = [DEFAULT, ...LOCALES.filter((key) => key !== DEFAULT)]
        return split(keys).every((group) => run(toFlags(group)))
}

process.exit(build() ? 0 : 1)
