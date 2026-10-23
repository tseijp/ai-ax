import { createForm } from '../model'
import { createQuery, createSheet } from '../sheet'
import { ctx } from '../context'
import { FieldView, RowContext } from '../../ui/field'
import { FieldBar } from '../../ui/bar'
import { Card, Cards, Kanban, Pinned } from '../../ui/cards'
import { RowInput, RowModal } from '../../ui/input'
import type { FormInput, FormUi } from '../../types'
export const shell = (ai: any, input: FormInput, ui: FormUi) => {
        ctx.ai = ai
        ctx.f = createForm(ai, input)
        ctx.ui = ui
        const { rowed, listed, visibleCols } = createQuery(ctx.f)
        const sheet = createSheet(ctx.f)
        return { ai, f: ctx.f, rowed, listed, visibleCols, sheet, FieldView, FieldBar, RowContext, Card, Cards, Kanban, Pinned, RowInput, RowModal }
}
export type FormShell = ReturnType<typeof shell>
