import { branch } from '@ai-ax/test-share'
import { brief, keyOf } from '@ai-ax/test-executor-share'
import { costOf } from '@ai-ax/test-executor-judge-cost'
import type { Cost, Count, Fail } from '@ai-ax/test-share'
import type { Bill } from '@ai-ax/test-executor-judge-cost'

type Device = Record<string, (args: any[]) => any>

export const createJudge = () => {
        const _axes: Record<string, Count> = {}
        const _fails: Fail[] = []
        const _bills: Bill[] = []
        const _notes: string[] = []
        const _regions: Record<string, number> = {}
        const _marks: Record<string, number> = {}
        let _at = 0
        const _count = (found: Record<string, number>, name: string) => void (found[name] = (found[name] ?? 0) + 1)
        const codes: Device = {
                check([axis, cond, note, known = '', seen = null]) {
                        const count = (_axes[axis] ??= { pass: 0, fail: 0, known: 0 })
                        const isPass = branch('if', 1, cond, null) < 0
                        if (isPass) return void count.pass++
                        count[known ? 'known' : 'fail']++
                        _fails.push({ axis, note, known, at: _at, seen: brief(seen ?? cond) })
                },
                bill: ([kind, tally, list = null]) => void _bills.push({ kind, tally, list }),
                note: ([text]) => void _notes.push(`${_at} ${keyOf(text)}`),
                reach: ([names]) => void names.forEach((name: any) => _count(_regions, keyOf(name))),
                mark: ([name]) => void _count(_marks, keyOf(name)),
        }
        return {
                codes,
                step: (at: number) => void (_at = at),
                close: (cost: Cost) => ({ axes: _axes, fails: _fails, notes: _notes, regions: _regions, marks: _marks, cost: costOf(_bills, cost) }),
        }
}
