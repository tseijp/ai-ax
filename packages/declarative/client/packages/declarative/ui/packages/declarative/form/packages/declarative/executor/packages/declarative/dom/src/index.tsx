import { fire, part, useSnap } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-ui-form-share'

type Props = Record<string, any>

const _TYPES: Record<string, string> = { number: 'number', date: 'date', datetime: 'datetime-local', time: 'time', link: 'url' }

const _FIXED = ['created', 'updated']

const _listOf = (text: any): string[] => (Array.isArray(text) ? text : String(text ?? '').split('\n').filter(Boolean))

const _picked = (value: string): string[] => (value.startsWith('[') ? JSON.parse(value) : _listOf(value))

const _toggled = (value: string, option: string) => JSON.stringify(_picked(value).includes(option) ? _picked(value).filter((found) => found !== option) : [..._picked(value), option])

const _Form = ({ page, names = '', required = '', path, children, ...rest }: Props) => {
        const split = (text: string) => String(text).split(',').filter(Boolean)
        const onSubmit = (e: any) => (e.preventDefault(), void fire(AREA, { type: 'submit', page, names: split(names), required: split(required), path }))
        return (
                <form data-part="form" data-sent={!!useSnap().sent} data-sending={!!useSnap().sending} onSubmit={onSubmit} {...rest}>
                        {children}
                </form>
        )
}

const _Field = ({ name, kind = 'text', options = '', value, onCommit, item, ...rest }: Props) => {
        const { draft = {}, lacks = [] } = useSnap()
        const held: string = value ?? draft[name] ?? ''
        const send = (next: string) => (onCommit ? onCommit(next) : void fire(AREA, { type: 'input', name, value: next }))
        const marks = { 'data-part': 'form-field', 'data-kind': kind, 'data-lack': lacks.includes(name) }
        const choice = (option: string, type: string, isOn: boolean, next: string) => (
                <label key={option} data-part="form-option" data-on={isOn} className={item}>
                        <input type={type} name={name} checked={isOn} onChange={() => send(next)} />
                        <span>{option}</span>
                </label>
        )
        if (_FIXED.includes(kind)) return <span {...marks} {...rest}>{held}</span>
        if (kind === 'check') return <input {...marks} type="checkbox" checked={held === 'true' || held === '1'} onChange={(e) => send(e.target.checked ? 'true' : '')} {...rest} />
        if (kind === 'radio') return <div {...marks} role="radiogroup" {...rest}>{_listOf(options).map((option) => choice(option, 'radio', held === option, option))}</div>
        if (kind === 'multi') return <div {...marks} role="group" {...rest}>{_listOf(options).map((option) => choice(option, 'checkbox', _picked(held).includes(option), _toggled(held, option)))}</div>
        if (kind === 'select')
                return (
                        <select {...marks} value={held} onChange={(e) => send(e.target.value)} {...rest}>
                                <option value="" />
                                {_listOf(options).map((option) => (
                                        <option key={option} value={option}>
                                                {option}
                                        </option>
                                ))}
                        </select>
                )
        if (kind === 'long') return <textarea {...marks} defaultValue={held} key={held} onBlur={(e) => e.target.value !== held && send(e.target.value)} {...rest} />
        if (onCommit) return <input {...marks} type={_TYPES[kind] ?? 'text'} defaultValue={held} key={held} onBlur={(e) => e.target.value !== held && send(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} {...rest} />
        return <input {...marks} type={_TYPES[kind] ?? 'text'} value={held} onChange={(e) => send(e.target.value)} {...rest} />
}

const _Done = ({ children, ...rest }: Props) => (useSnap().sent ? <div data-part="form-done" {...rest}>{children}</div> : null)

export const Form = Object.assign(_Form, { Field: _Field, Label: part('form-label', 'label'), Submit: part('form-submit', 'button'), Done: _Done })
