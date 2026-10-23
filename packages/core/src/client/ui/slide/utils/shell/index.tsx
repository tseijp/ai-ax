import { createModel } from '../model'
import { ctx } from '../context'
import { Board, Deselect, PageCard, ReadPage, ZoomView, shownPages, sortPages } from '../../ui/board'
import { ColsPick, OrderPick, PagePick } from '../../ui/menu'
import { ReadSection, SectionBody, SectionView } from '../../ui/section'
import { Cell, Frame, Grip, SectionGrip } from '../../ui/cell'
import { GroupView, ReadCell } from '../../ui/group'
import { ButtonView, Carousel, TableView, TocView } from '../../ui/views'
import { Float, Rich, RichEdit, useFrag } from '../../ui/rich'
import { FormatToolbar } from '../../ui/format'
import { ButtonToolbar, CarouselToolbar, GroupToolbar, ImageToolbar, LinkRow, SmallToolbar, TableToolbar, WidgetToolbar } from '../../ui/bars'
import { Shape, sectionBg } from '../../ui/atoms'
import { Palette } from '../../ui/palette'
import type { SlideInput } from '../../ui/context'
const picked = (then: (src: string, a: any, input: any) => any) => async (input: any, _n: any, a: any) => {
        const src = await ctx.input.pickImage?.()
        if (!src) return 'canceled'
        return then(src, a, input ?? {})
}
export const shell = (ai: any, input: SlideInput = {}) => {
        ctx.ai = ai
        ctx.m = createModel(ai)
        ctx.input = input
        ai.override('upload_section_image', picked((src, a, { id }) => a.set_section_image({ id, src })))
                .override('upload_element_image', picked((src, a, { id }) => a.set_element_image({ id, src })))
                .override('upload_carousel_image', picked((src, a) => a.add_carousel_image({ src })))
                .override('replace_carousel_image', picked((src, a) => a.set_carousel_image({ src })))
                .override('upload_carousel', async (_i: any, _n: any, a: any) => {
                        const srcs = (await input.pickImages?.(true)) ?? []
                        return srcs.length === 0 ? 'canceled' : a.add_carousel({ srcs })
                })
        return { ai, m: ctx.m, Board, PageCard, ReadPage, ZoomView, Deselect, PagePick, ColsPick, OrderPick, SectionView, ReadSection, SectionBody, Cell, ReadCell, GroupView, Frame, Grip, SectionGrip, ButtonView, Carousel, TableView, TocView, Float, Rich, RichEdit, useFrag, FormatToolbar, ButtonToolbar, CarouselToolbar, GroupToolbar, ImageToolbar, LinkRow, SmallToolbar, TableToolbar, WidgetToolbar, Shape, Palette, sectionBg, shownPages, sortPages }
}
export type SlideShell = ReturnType<typeof shell>
