import { actions } from './actions'
import { createModel, uid } from './model'
import { shell } from './shell'
import type { SlideState } from './types'
export * from './const'
export { layouts } from './actions/blocks'
export { emptyRows } from './actions/items'
export { editAtom, richAtom, syncedAtom } from './atoms'
export { ctx as slideCtx, PageContext, usePid } from './ui/context'
export * from './utils/layout'
export * from './utils/rich'
export * from './utils/gesture'
export { visibleSlot } from './utils/slot'
export { Shape, sectionBg } from './ui/atoms'
export { Palette } from './ui/palette'
export type { ElementEntry, PageEntry, SectionEntry, SlideActions, SlideState } from './types'
export type { Model } from './model'
export type { ItemView, SlideInput } from './ui/context'
export type { SlideShell } from './shell'
const state: SlideState = { page: '', active: '', selected: '', zoom: '', range: null, menu: '', formatMenu: '', colors: [], swatch: '#1f6c93', theme: 'simple', font: 'デフォルト', cols: 12, pick: '', order: 'tree' }
const ui = ['page', 'active', 'selected', 'zoom', 'range', 'menu', 'formatMenu', 'pick', 'order']
export const itemsOf = (kind: string) => ({
        fields: (ai: any, pid: string) => createModel(ai).items(pid).filter((el) => el.kind === kind) as any[],
        add: (ai: any, item: any, sid?: string) => ai.add_item({ item, id: sid }),
        remove: (ai: any, key: string) => ai.remove_element({ id: key }),
        patch: (ai: any, key: string, patch: any) => ai.set_item({ id: key, patch }),
        copy: (ai: any, key: string) => ai.copy_element({ id: key }),
})
export const slide = { state, ui, actions, shell, model: createModel, uid, itemsOf }
