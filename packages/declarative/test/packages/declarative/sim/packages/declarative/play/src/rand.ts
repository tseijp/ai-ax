import type { Region } from './types.ts'

const _WORDS: Record<string, string[]> = {
        ascii: ['alpha', 'Beta', '7', '10', '-3.5', 'a b', '100%'],
        japanese: ['売上', '担当', '会議 十二月', '東京都', 'あいうえお', '🍣と🍺'],
        symbol: ["it's", '"q"', 'a\\b', '%_$page', 'x\ny', '{"a":1}', 'null'],
        lengthy: ['lorem ipsum dolor sit amet '.repeat(12)],
}

export const USES = ['calm', 'crowd']

export const EVENTS = ['none', 'restart', 'crash', 'fault']

export const TEXTS = Object.keys(_WORDS)

export const createRand = (seed: number, text = 'ascii') => {
        let _state = Math.imul(seed + 1, 2654435761) >>> 0
        const _next = () => {
                _state = (_state + 0x6d2b79f5) >>> 0
                const _mixed = Math.imul(_state ^ (_state >>> 15), _state | 1)
                return ((_mixed ^ (_mixed + Math.imul(_mixed ^ (_mixed >>> 7), _mixed | 61))) >>> 0) / 4294967296
        }
        const below = (size: number) => Math.floor(_next() * size)
        const pick = <T>(list: T[]): T => list[below(list.length)]
        const word = () => pick(_WORDS[text])
        return { below, pick, word, fresh: () => `${word().slice(0, 12)}${below(1000)}` }
}

export const regionOf = (seed: number, turns: number): Region => ({ seed, turns, use: USES[seed % 2], event: EVENTS[Math.floor(seed / 2) % 4], text: TEXTS[Math.floor(seed / 8) % 4] })
