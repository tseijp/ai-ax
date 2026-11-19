import { actions } from './actions'
import { shell } from './shell'
import { editAtom, richAtom, syncedAtom } from './atoms'
import { PageContext, RowContext } from './atoms/context'
import { build, fill, plain, revive, snapshot } from './utils/rich'
import { blocks, blocksLabel, devices, fonts, orderMenu, pageFont, rowItems, swatches, themes } from './const'
import type { SlideState } from './types'
import { SP_BREAK, colsOf, maxShown, pageWidth, widthOf } from './utils/layout/utils/frame'
import { createModel } from './utils/layout'
import { uid } from '../utils'
export type { ElementEntry, PageEntry, SectionEntry, SlideActions, SlideState } from './types'
export type { ItemView, RowRef, SlideInput } from './atoms/context'
export type { SlideShell } from './shell'
const state: SlideState = { page: '', active: '', selected: '', zoom: '', range: null, menu: '', formatMenu: '', colors: [], swatch: '#1f6c93', theme: 'simple', font: 'デフォルト', cols: 12, pick: '', order: 'tree' }
const ui = ['page', 'active', 'selected', 'zoom', 'range', 'menu', 'formatMenu', 'pick', 'order']
const itemsOf = (kind: string) => ({
        fields: (ai: any, pid: string) =>
                createModel(ai)
                        .items(pid)
                        .filter((el) => el.kind === kind) as any[],
        add: (ai: any, item: any, sid?: string) => ai.add_item({ item, id: sid }),
        remove: (ai: any, key: string) => ai.remove_element({ id: key }),
        patch: (ai: any, key: string, patch: any) => ai.set_item({ id: key, patch }),
        copy: (ai: any, key: string) => ai.copy_element({ id: key }),
})
export type { Model } from './utils/layout/model'
export const slide = { state, ui, actions, shell, model: createModel, uid, itemsOf, editAtom, richAtom, syncedAtom, PageContext, RowContext, revive, snapshot, plain, fill, build, pageWidth, maxShown, SP_BREAK, widthOf, colsOf, devices, pageFont, rowItems, blocks, blocksLabel, orderMenu, fonts, swatches, themes }
