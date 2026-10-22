import { actions } from './actions'
import { createForm } from './model'
import { createQuery, createSheet } from './sheet'
import { shell } from './shell'
import type { FormState } from './types'
export * from './const'
export { RowContext } from './ui/field'
export type { FieldEntry, FieldProps, FormActions, FormInput, FormState, FormUi, RowEntry } from './types'
export type { Form } from './model'
export type { FormShell } from './shell'
const state: FormState = { row: '', fieldMenu: '' }
const ui = ['row', 'fieldMenu']
export const form = { state, ui, actions, shell, model: createForm, query: createQuery, sheet: createSheet }
