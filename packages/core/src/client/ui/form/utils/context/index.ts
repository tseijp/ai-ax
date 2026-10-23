import type { Form } from '../model'
import type { FormUi } from '../../types'
export const ctx: { ai: any; f: Form; ui: FormUi } = { ai: null as any, f: null as any, ui: { render: () => null, flip: () => () => {}, open: () => false } }
