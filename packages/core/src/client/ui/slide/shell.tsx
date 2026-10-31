import { PageContext, RowContext, pidHook, rowHook } from './atoms/context'
import { createBoard, shownPages, sortPages } from './atoms/board'
import { createMenu } from './atoms/menu'
import { createSection } from './atoms/section'
import { createCell } from './atoms/cell'
import { createGroup } from './atoms/group'
import { createViews } from './atoms/views'
import { createRich } from './atoms/rich'
import { createFormat } from './atoms/format'
import { createBars } from './atoms/bars'
import { Shape, sectionBg } from './atoms/atoms'
import { Palette } from './atoms/palette'
import type { SlideInput } from './atoms/context'
import { createModel } from './utils/layout'
const picked = (pick: () => Promise<string>, then: (src: string, a: any, input: any) => any) => async (input: any, _n: any, a: any) => {
        const src = await pick()
        if (!src) return 'canceled'
        return then(src, a, input ?? {})
}
export const shell = (ai: any, input: SlideInput = {}) => {
        const m = createModel(ai)
        const pick = () => input.pickImage?.() ?? Promise.resolve('')
        ai.override(
                'upload_section_image',
                picked(pick, (src, a, { id }) => a.set_section_image({ id, src })),
        )
                .override(
                        'upload_element_image',
                        picked(pick, (src, a, { id }) => a.set_element_image({ id, src })),
                )
                .override(
                        'upload_carousel_image',
                        picked(pick, (src, a) => a.add_carousel_image({ src })),
                )
                .override(
                        'replace_carousel_image',
                        picked(pick, (src, a) => a.set_carousel_image({ src })),
                )
                .override('upload_carousel', async (_i: any, _n: any, a: any) => {
                        const srcs = (await input.pickImages?.(true)) ?? []
                        return srcs.length === 0 ? 'canceled' : a.add_carousel({ srcs })
                })
        const scope = { ai, m, input, usePid: pidHook(ai), useRow: rowHook() }
        const parts: any = {}
        const builders = [createRich, createBars, createViews, createFormat, createMenu, createGroup, createCell, createSection, createBoard]
        builders.forEach((build) => Object.assign(parts, build(scope, parts)))
        return { ai, m, PageContext, RowContext, Shape, Palette, sectionBg, shownPages, sortPages, ...parts }
}
export type SlideShell = ReturnType<typeof shell>
