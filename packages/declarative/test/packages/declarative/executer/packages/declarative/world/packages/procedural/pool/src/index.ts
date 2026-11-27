import { CLASSES } from '@ai-ax/test-share'
import { canon } from '@ai-ax/test-executer-share'
import type { Form, Outcome, Step } from '@ai-ax/test-share'

type Pool = Record<string, any[]>

export interface Alarm {
        at: number
        steps: Step[]
}

const _ROOM = 24

const _DEPTH = 4

const _isScalar = (value: any) => typeof value === 'string' || typeof value === 'number'

const _isShort = (value: any) => typeof value !== 'string' || (value.length > 0 && value.length <= 80)

const _add = (pool: Pool, name: string, value: any) => {
        const rest = (pool[name] ?? []).filter((found) => canon(found) !== canon(value))
        pool[name] = [...rest, value].slice(-_ROOM)
}

const _keep = (pool: Pool, name: string, value: any) => {
        if (!_isScalar(value) || !_isShort(value)) return
        _add(pool, name, value)
        _add(pool, typeof value === 'number' ? '#' : '$', value)
}

const _walk = (pool: Pool, name: string, value: any, depth: number) => {
        if (depth > _DEPTH || value === null || value === undefined) return
        if (Array.isArray(value)) return value.slice(0, 40).forEach((item) => _walk(pool, name, item, depth + 1))
        if (typeof value !== 'object') return _keep(pool, name, value)
        Object.keys(value).slice(0, 40).forEach((key) => _walk(pool, key, value[key], depth + 1))
}

export const pooled = (pool: Pool = {}, payload: any, outcome: Outcome): Pool => {
        const next = { ...pool }
        const slim = Object.entries(payload?.input ?? {}).filter(([, value]) => !Array.isArray(value) || !Array.isArray(value[0]))
        if (outcome?.error !== '') return next
        if (payload?.form) next[`@${payload.form}`] = [Object.fromEntries(slim)]
        _walk(next, '', payload?.input ?? {}, 1)
        _walk(next, '', outcome.ok, 1)
        return next
}

const _judged = (form: Form & { state?: string; tries?: number }, outcome: Outcome) => {
        const bad = Object.keys(form.fields).find((field) => new RegExp(`\\.${field.replace(/[^\w]/g, '.')}(\\W|$)`).test(outcome.error))
        const next = bad ? CLASSES[CLASSES.indexOf(form.fields[bad] || CLASSES[0]) + 1] : undefined
        if (outcome.error === '') return { ...form, state: 'done' }
        if (bad && next) return { ...form, fields: { ...form.fields, [bad]: next } }
        if (bad || (form.tries ?? 0) >= 2) return { ...form, state: 'dead' }
        return { ...form, tries: (form.tries ?? 0) + 1 }
}

export const admitted = (forms: Form[] = [], cases: { form: string }[], outcomes: Outcome[]): Form[] => {
        const found = new Map(cases.map((item, at) => [item.form, outcomes[at]]))
        return forms.map((form) => (found.has(form.name) ? _judged(form, found.get(form.name)!) : form))
}

export const dueOf = (alarms: Map<string, Alarm>, now: number, end: number): { at: number; name: string } | null => {
        const due = [...alarms].filter(([, alarm]) => alarm.at <= end).sort((a, b) => a[1].at - b[1].at || (a[0] < b[0] ? -1 : 1))[0]
        return due ? { at: Math.max(now, due[1].at), name: due[0] } : null
}
