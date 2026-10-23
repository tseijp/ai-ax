import { createForm } from './model'
import { createQuery, createSheet } from './utils/sheet'
import { RowContext, createField } from './atoms/field'
import { createBar } from './atoms/bar'
import { createCards } from './atoms/cards'
import { createInput } from './atoms/input'
import type { FormInput, FormUi } from './types'
export const shell = (ai: any, input: FormInput, ui: FormUi) => {
        const f = createForm(ai, input)
        const { rowed, listed, visibleCols } = createQuery(f)
        const sheet = createSheet(f)
        const scope = { ai, f, ui }
        const parts: any = {}
        ;[createField, createBar, createCards, createInput].forEach((build) => Object.assign(parts, build(scope, parts)))
        return { ai, rowed, listed, visibleCols, sheet, RowContext, ...parts }
}
export type FormShell = ReturnType<typeof shell>
