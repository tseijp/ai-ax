import { createForm } from './model'
import { createQuery, createSheet } from './utils/sheet'
import { createField } from './atoms/field'
import { createBar } from './atoms/bar'
import { createCards } from './atoms/cards'
import { rowName } from './const'
import type { FormInput, FormUi } from './types'
export const shell = (ai: any, input: FormInput, ui: FormUi) => {
        const f = createForm(ai, input)
        const { rowed, listed, visibleCols } = createQuery(f)
        const sheet = createSheet(f)
        const rows = (pid: string) => f.alive(pid).map((r) => ({ id: r.id, name: f.titleOf(r, pid) || rowName(r.id) }))
        const scope = { ai, f, ui }
        const parts: any = {}
        ;[createField, createBar, createCards].forEach((build) => Object.assign(parts, build(scope, parts)))
        return { ai, f, rowed, listed, visibleCols, sheet, rows, ...parts }
}
export type FormShell = ReturnType<typeof shell>
