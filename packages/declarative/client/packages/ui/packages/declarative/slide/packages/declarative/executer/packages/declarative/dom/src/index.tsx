import { Children, useEffect } from 'react'
import { Scope, fire, part, useScope, useSnap } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-slide-share'

type Props = Record<string, any>

const _Page = ({ children, ...rest }: Props) => {
        const { cols = 12, width = 1280, level = 100 } = useSnap()
        return <div data-part="slide" data-cols={cols} style={{ maxWidth: width, zoom: level / 100 }} {...rest}>{children}</div>
}

const _Section = ({ id, spans = '', children, ...rest }: Props) => {
        const snap = useSnap()
        const cols = snap.cols ?? 12
        const places = snap[`place/${id}`] ?? []
        useEffect(() => void fire(AREA, { type: 'place', id, spans: String(spans).split(',').map((span) => Number(span) || undefined).slice(0, Children.count(children)) }), [id, spans, cols, Children.count(children)])
        return (
                <section data-part="slide-section" data-active={snap.active === id} style={{ display: 'grid', gridTemplateColumns: `repeat(${cols * 2}, minmax(0, 1fr))` }} {...rest}>
                        {Children.map(children, (child, at) => (
                                <Scope.Provider value={{ section: id, place: places[at] }}>{child}</Scope.Provider>
                        ))}
                </section>
        )
}

const _Item = ({ id, children, ...rest }: Props) => {
        const { section, place } = useScope()
        const key = `${section}:${id}`
        return <div data-part="slide-item" data-selected={useSnap().selected === key} style={{ gridColumn: place ? `span ${place.fit}` : undefined }} onClick={(e) => (e.stopPropagation(), void fire(AREA, { type: 'select', id: key }))} {...rest}>{children}</div>
}

const _Cols = ({ value, children, ...rest }: Props) => <button data-part="slide-cols" onClick={() => void fire(AREA, { type: 'cols', value })} {...rest}>{children}</button>

export const Slide = Object.assign(_Page, { Section: _Section, Item: _Item, Cols: _Cols, Toolbar: part('slide-toolbar') })
