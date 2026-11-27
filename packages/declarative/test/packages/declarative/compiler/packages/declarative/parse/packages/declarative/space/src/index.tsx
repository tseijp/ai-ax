import { EVENTS, USES } from '@ai-ax/test-share'
import { intOf, pickOf, roll } from '@ai-ax/test-compiler-share'
import type { Region, World } from '@ai-ax/test-share'

const _TEXTS = ['ascii', 'japanese', 'symbol', 'lengthy']

const _DIMS = [USES.length, USES.length * EVENTS.length]

export const space = (world: World, seed: number, turns: number): Region => {
        const names = (kind: string) => Array.from({ length: intOf(roll(seed, 'count', kind), world.kinds[kind].count[0], world.kinds[kind].count[1]) }, (_, at) => `${kind}${at + 1}`)
        return {
                seed,
                turns,
                use: USES[seed % _DIMS[0]],
                event: EVENTS[Math.floor(seed / _DIMS[0]) % EVENTS.length],
                bulk: Math.floor(seed / _DIMS[1]) % world.bulk.length,
                text: pickOf(roll(seed, 'text'), _TEXTS),
                nodes: Object.fromEntries(Object.keys(world.kinds).map((kind) => [kind, names(kind)])),
        }
}

export const regions = (world: World): string[] => [...USES.map((use) => `use:${use}`), ...EVENTS.map((event) => `event:${event}`), ...world.bulk.map((_, at) => `bulk:${at}`), ..._TEXTS.map((text) => `text:${text}`)]
