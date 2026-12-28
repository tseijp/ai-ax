import { fence, line, table } from './md.ts'
import type { Part, Shown } from './md.ts'

const _LETTER: Record<string, string> = { server: 'S', client: 'C' }

export const machine = (name: string, ops: string[], listed: Record<string, any[][]>, shown: Shown = {}): Part[] => [`## ${name}`, fence(ops.map((op, at) => `${String(at).padStart(2, '0')} ${op}`)), ...Object.keys(listed).flatMap((type): Part[] => [`### ${name} ${type}`, fence(listed[type].map((row) => line(row, shown)))])]

export const statements = (sides: Record<string, string>, listed: Record<string, any[][]>, cost: (name: string) => number): Part[] => {
        const names = Object.keys(listed)
        const calls = (name: string) => listed[name].filter((row) => row[1] === 'dev')
        const letter = (device: string) => _LETTER[sides[device]] ?? '·'
        const devices = (name: string) => calls(name).map((row) => String(row[5][0]))
        const lanes = (name: string) => devices(name).reduce((text, device, at, all) => (at > 0 && letter(all[at - 1]) === letter(device) ? `${text} ${device}` : `${text}${at ? '] → ' : ''}${letter(device)}[${device}`), '')
        const lock = (name: string) => (listed[name].find((row) => row[1] === 'hold')?.[5] ?? []).join(' ')
        const shown = { sides: Object.fromEntries(names.flatMap((name) => calls(name).map((row) => [row[6], letter(String(row[5][0]))]))) }
        return [
                '## 経路と lock',
                '経路は machine を呼ぶ順で、S は server、C は client、· は caller。hop は side をまたぐ回数。lock は server の区間で保持する machine。',
                table(['statement', '経路', 'hop', 'lock'], names.map((name) => [name, lanes(name) ? `${lanes(name)}]` : '-', cost(name), lock(name) || '-'])),
                '## machine を使う statement',
                table(['machine', 'side', 'statement'], Object.keys(sides).map((device) => [device, sides[device], names.filter((name) => devices(name).includes(device)).join(' ') || '-'])),
                '## bytecode',
                ...names.flatMap((name): Part[] => [`### ${name}`, fence(listed[name].map((row) => line(row, shown)))]),
        ]
}
