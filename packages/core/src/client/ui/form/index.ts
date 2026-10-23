import { actions } from './actions'
import { createForm } from './model'
import { createQuery, createSheet } from './utils/sheet'
import { shell } from './shell'
import { fieldKinds, fieldLabel } from './const'
import { RowContext } from './atoms/field'
import type { FormState } from './types'
export type { FieldEntry, FieldProps, FormActions, FormInput, FormState, FormUi, RowEntry } from './types'
export type { Form } from './model'
export type { FormShell } from './shell'
const state: FormState = { row: '', fieldMenu: '' }
const ui = ['row', 'fieldMenu']
export const form = { state, ui, actions, shell, model: createForm, query: createQuery, sheet: createSheet, fieldKinds, fieldLabel, RowContext }
