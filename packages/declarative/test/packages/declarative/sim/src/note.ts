import type { Outcome, Region } from '@ai-ax/test-sim-play'

export interface Fail {
        axis: string
        note: string
        known: string
        at: number
        step: string
        seen: string
}

export interface Report {
        title: string
        steps: number
        region: Region | null
        axes: Record<string, [kept: number, broken: number]>
        used: Record<string, [done: number, refused: number]>
        fields: Record<string, [done: number, refused: number]>
        pairs: Record<string, [done: number, refused: number]>
        fails: Fail[]
        log: string[]
}

const _FEW = 400

export const createNote = (title: string, { rules, known }: { rules: Record<string, string>; known: Record<string, string> }) => {
        const _axes: Report['axes'] = {}
        const [_used, _fields, _pairs]: Report['used'][] = [{}, {}, {}]
        const _fails: Fail[] = []
        const _log: string[] = []
        let _prior = ''
        const told = (step: string) => void _log.push(step.slice(0, _FEW))
        return {
                told,
                async used(name: string, form: string, input: any, job: Promise<Outcome>) {
                        const _out = await job
                        const _rows = [(_used[form] ??= [0, 0]), ...Object.keys(input ?? {}).map((it) => (_fields[`${form}.${it}`] ??= [0, 0]))]
                        _rows.forEach((row) => row[_out.error ? 1 : 0]++)
                        told(`${name} ${form} ${JSON.stringify(input ?? {})}${_out.error ? ` → ${_out.error}` : ''}`)
                        return _out
                },
                paired(form: string) {
                        if (_prior) (_pairs[`${_prior} ${form}`] ??= [0, 0])[0]++
                        _prior = form
                },
                check(axis: string, isKept: boolean, note = rules[axis] ?? axis, seen: any = null) {
                        const _row = (_axes[axis] ??= [0, 0])
                        _row[isKept ? 0 : 1]++
                        if (!isKept) _fails.push({ axis, note, known: known[note] ?? '', at: _log.length, step: _log.at(-1) ?? '', seen: (JSON.stringify(seen) ?? '').slice(0, _FEW * 2) })
                        return isKept
                },
                last: () => _log.slice(-3).join('\n'),
                report: (region: Region | null): Report => ({ title, steps: _log.length, region, axes: _axes, used: _used, fields: _fields, pairs: _pairs, fails: _fails, log: _log }),
        }
}
