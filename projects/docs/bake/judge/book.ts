import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { RES } from './photo'

const FILE = join(RES, 'score.json')

const open = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {})

export const note = (section: string, value: unknown) => {
        mkdirSync(RES, { recursive: true })
        writeFileSync(FILE, JSON.stringify({ ...open(), [section]: value }, null, 8) + '\n')
}

export const stat = (list: number[]) => {
        const mean = list.reduce((a, v) => a + v, 0) / list.length
        const spread = Math.sqrt(list.reduce((a, v) => a + (v - mean) ** 2, 0) / list.length)
        const round = (v: number) => Math.round(v * 10) / 10
        return { mean: round(mean), spread: round(spread), least: Math.min(...list), most: Math.max(...list), list }
}
