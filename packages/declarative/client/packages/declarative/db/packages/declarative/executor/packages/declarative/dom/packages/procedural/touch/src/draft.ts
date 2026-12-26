import { COMPILER } from '@ai-ax/client-db-share'
import type { Mark } from '@ai-ax/client-db-executor-dom-touch-ink'

interface Held {
        text: string
        marks: Mark[]
}

const [_PAUSE, _MOST] = [800, 3000]

const _firm = ({ text, marks }: Held): Held => ({ text, marks: marks.filter(([start, stop]) => start < stop) })

const _keyOf = ({ text, marks }: Held) => JSON.stringify([text, ...marks.map((it) => JSON.stringify(it)).sort()])

const _isSame = (a: Held, b: Held) => _keyOf(a) === _keyOf(b)

const _endOf = (was: string, now: string) => {
        let [from, to] = [was.length, now.length]
        while (from > 0 && to > 0 && was[from - 1] === now[to - 1]) (from--, to--)
        return was === now ? {} : { start: to, stop: to }
}

export const createDraft = (given: Held) => {
        let _base = given
        let [_last, _lost]: (Held | null)[] = [null, null]
        let [_count, _since] = [0, 0]
        const _own = () => _last ?? _base
        return {
                isSending: () => _count > 0,
                isDirty: (held: Held) => !_isSame(_firm(held), _own()) && !(_lost && _isSame(_firm(held), _lost)),
                wait(now: number) {
                        _since ||= now
                        return Math.max(0, Math.min(_PAUSE, _since + _MOST - now))
                },
                send(held: Held): [was: Held, now: Held] {
                        const { text: _text, marks: _marks } = _own()
                        _last = _firm(held)
                        _count++
                        _since = 0
                        return [{ text: _text, marks: _marks }, _last]
                },
                done(was: Held, isKept: boolean) {
                        _count--
                        _lost = isKept ? null : _last
                        if (!isKept && _count === 0) _last = was
                },
                came(next: Held, isTurned = false): ((step: any) => any) | null {
                        if (_count > 0) return null
                        const _from = _own()
                        _base = next
                        _last = null
                        if (_isSame(_from, next)) return null
                        return (step) => {
                                const _made = COMPILER.seen('merged', null, { base: _from, mine: { ...step, ..._firm(step) }, next })
                                const _held = step.marks.filter(([start, stop]: Mark) => start === stop).map(([, , name, value]: Mark) => [_made.start, _made.start, name, value])
                                return { ...step, ..._made, marks: [..._made.marks, ..._held], ...(isTurned && _endOf(step.text, _made.text)) }
                        }
                },
        }
}
