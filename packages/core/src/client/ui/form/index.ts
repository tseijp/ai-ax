import { actions } from './actions'
import { createForm } from './utils/model'
import { createQuery, createSheet } from './utils/sheet'
import { shell } from './utils/shell'
import { fieldKinds, fieldLabel } from './const'
import { RowContext } from './ui/field'
import type { FormState } from './types'
export type { FieldEntry, FieldProps, FormActions, FormInput, FormState, FormUi, RowEntry } from './types'
export type { Form } from './utils/model'
export type { FormShell } from './utils/shell'
const state: FormState = { row: '', fieldMenu: '' }
const ui = ['row', 'fieldMenu']
export const form = { state, ui, actions, shell, model: createForm, query: createQuery, sheet: createSheet, fieldKinds, fieldLabel, RowContext }
