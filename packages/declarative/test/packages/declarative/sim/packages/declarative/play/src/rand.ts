import type { Region } from './types.ts'

// @NOTE 同じ store に住む隣の利用者の公開 id。公開 link を見た人は誰でも知っている値なので、入力に混ぜる
export const FAR = '7a1e0000-0000-4000-8000-00000000beef'

const _WORDS: Record<string, string[]> = {
        ascii: ['alpha', 'Beta', '7', '10', '-3.5', 'a b', '100%'],
        japanese: ['売上', '担当', '会議 十二月', '東京都', 'あいうえお', '🍣と🍺'],
        symbol: ["it's", '"q"', 'a\\b', '%_$page', 'x\ny', '{"a":1}', 'null', FAR, '../u2/far', `../.pub/${FAR}/home`],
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

const _primeOf = (size: number): number => (Array.from({ length: size }, (_, at) => at).every((it) => it < 2 || size % it > 0) ? size : _primeOf(size + 1))

export const walkOf = (nth: number, size: number) => {
        const _round = _primeOf(Math.max(size, 3))
        const _at = nth - _round * 2
        const _stride = 1 + (Math.floor(_at / _round) % (_round - 1))
        return _at < 0 ? Math.floor(nth / 2) : ((_at % _round) * _stride) % _round
}

export const regionOf = (seed: number, turns: number): Region => ({ seed, turns, use: USES[seed % 2], event: EVENTS[Math.floor(seed / 2) % 4], text: TEXTS[Math.floor(seed / 8) % 4] })
