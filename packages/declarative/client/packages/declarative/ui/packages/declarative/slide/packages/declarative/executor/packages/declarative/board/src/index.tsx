import { stop } from '@ai-ax/client-share'
import { mount, rest, setRotated, showGuide } from '@ai-ax/client-ui-slide-executor-board-gesture'
import { Grid, Group, Item, Page, Section, Sections } from './item.tsx'
import { Zoom } from './zoom.tsx'

export { AREA } from '@ai-ax/client-ui-slide-executor-board-gesture'

type Props = Record<string, any>

const _TOUCH = { touchAction: 'none' as const }

const _mark = (name: string, marks: Props) => ({ style, ...rest }: Props) => <span data-part={name} {...marks} style={{ ..._TOUCH, ...style }} onClick={stop} {...rest} />

const _Handle = ({ edge, style, ...rest }: Props) => <span data-part="slide-handle" data-handle={edge} style={{ ..._TOUCH, ...style }} onClick={stop} {...rest} />

const _Body = (props: Props) => <div data-part="slide-body" data-body="" {...props} />

export const Board = Object.assign(Page, { Sections, Section, Grid, Group, Item, Grip: _mark('slide-grip', { 'data-grip': '' }), Rail: _mark('slide-rail', { 'data-sgrip': '' }), Handle: _Handle, Body: _Body, Zoom })

export const DEVICES: Record<string, (detail: any) => void> = {
        mount: (given) => mount(given),
        guide: (detail) => showGuide(detail),
        rest: () => rest(),
        fail: (text) => void Promise.reject(new Error(text)),
        lens: (isRotated) => setRotated(!!isRotated),
}
