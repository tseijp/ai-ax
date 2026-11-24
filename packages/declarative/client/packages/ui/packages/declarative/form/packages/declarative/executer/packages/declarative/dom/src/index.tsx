import { fire, part, useSnap } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-form-share'

type Props = Record<string, any>

const _TYPES: Record<string, string> = { number: 'number', date: 'date', datetime: 'datetime-local', time: 'time', link: 'url', check: 'checkbox' }

const _Form = ({ page, names = '', required = '', path, children, ...rest }: Props) => {
        const split = (text: string) => String(text).split(',').filter(Boolean)
        const onSubmit = (e: any) => (e.preventDefault(), void fire(AREA, { type: 'submit', page, names: split(names), required: split(required), path }))
        return <form data-part="form" data-sent={!!useSnap().sent} onSubmit={onSubmit} {...rest}>{children}</form>
}

const _Field = ({ name, kind = 'text', ...rest }: Props) => {
        const { draft = {}, lacks = [] } = useSnap()
        const send = (value: string) => void fire(AREA, { type: 'input', name, value })
        if (kind === 'check') return <input data-part="form-field" data-kind={kind} type="checkbox" checked={draft[name] === 'true'} onChange={(e) => send(String(e.target.checked))} {...rest} />
        return <input data-part="form-field" data-kind={kind} data-lack={lacks.includes(name)} type={_TYPES[kind] ?? 'text'} value={draft[name] ?? ''} onChange={(e) => send(e.target.value)} {...rest} />
}

const _Done = ({ children, ...rest }: Props) => (useSnap().sent ? <div data-part="form-done" {...rest}>{children}</div> : null)

export const Form = Object.assign(_Form, { Field: _Field, Label: part('form-label', 'label'), Submit: part('form-submit', 'button'), Done: _Done })
