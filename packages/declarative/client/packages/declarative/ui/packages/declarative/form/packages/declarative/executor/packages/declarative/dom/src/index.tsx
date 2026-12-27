import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { fire, isOn, listOf, part, stampedOf, useCarry, useSnap, useTurn } from '@ai-ax/client-share'
import { LATE, useSent } from './sent.ts'

export const AREA = 'form'

type Props = Record<string, any>

const _TYPES: Record<string, string> = { number: 'number', date: 'date', datetime: 'datetime-local', time: 'time', link: 'url' }

const _FITS: Record<string, RegExp> = { number: /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i, date: /^\d{4}-\d\d-\d\d$/, datetime: /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/, time: /^\d\d:\d\d(:\d\d)?$/ }

const _FIXED = ['created', 'updated']

const _PICKS = ['date', 'datetime-local', 'time']

const _listOf = (text: any): string[] => (Array.isArray(text) ? text : String(text ?? '').split('\n').filter(Boolean))

const _picked = (value: string) => listOf(value, 'multi').flatMap(_listOf)

const _typeOf = (kind: string, held: string) => (held === '' || !_FITS[kind] || _FITS[kind].test(held) ? (_TYPES[kind] ?? 'text') : 'text')

const _choices = (options: any, held: string[]) => [...new Set([..._listOf(options), ...held])]

const _toggled = (value: string, option: string) => {
        const [held, isHeld] = [_picked(value), _picked(value).includes(option)]
        const next = isHeld ? held.filter((found) => found !== option) : [...held, option]
        return next.length ? JSON.stringify(next) : ''
}

const _Form = ({ page, names = [], required = [], path, children, ...rest }: Props) => {
        const onSubmit = (e: any) => (e.preventDefault(), void fire(AREA, { type: 'submit', page, names, required, path }))
        return (
                <form data-part="form" data-sent={!!useSnap().sent} data-sending={!!useSnap().sending} onSubmit={onSubmit} {...rest}>
                        {children}
                </form>
        )
}

const _Input = ({ type, ...rest }: Props) => {
        const [isOpen, setOpen] = useState(false)
        const turned = useRef<any>(null)
        const open = ({ type: name, target }: any) => {
                if (name === 'focus' && target.type !== type) turned.current = target
                setOpen(true)
        }
        useLayoutEffect(() => {
                const node = turned.current
                if (node && document.activeElement === node) (node.blur(), node.focus())
                turned.current = null
        }, [isOpen])
        return <input type={!isOpen && rest.value === '' && rest.placeholder && _PICKS.includes(type) ? 'text' : type} onPointerDownCapture={open} onFocusCapture={open} onBlurCapture={() => void (turned.current || setOpen(false))} {...rest} />
}

const _Typed = ({ as: As = _Input, id, held, send, ...rest }: Props) => {
        const [typed, setTyped] = useState<{ text: string; isBroken: boolean; isSent: boolean } | null>(null)
        const [left, isFocused, isKeyed, node] = [useRef(() => {}), useRef(false), useRef(false), useRef<any>(null)]
        const commit = (one: typeof typed & {}) => void Promise.resolve(send(one.text)).then(() => setTimeout(() => setTyped((now) => (now === one ? null : now)), LATE))
        left.current = () => void (isFocused.current && typed && !typed.isBroken && !typed.isSent && typed.text !== held && commit(typed))
        const onBlur = ({ target }: any) => {
                left.current()
                isFocused.current = false
                if (target.validity?.badInput) target.value = ''
                if (typed?.isBroken) setTyped(null)
        }
        const onChange = ({ target }: any) => {
                const next = { text: target.value, isBroken: !!target.validity?.badInput, isSent: target.type === 'date' && !isKeyed.current }
                setTyped(next)
                if (next.isSent) commit(next)
        }
        const got = ({ was, spot, ...came }: Props) => {
                Object.assign(was, { current: false })
                Object.assign(isFocused, { current: true })
                setTyped(came.typed)
                queueMicrotask(() => (node.current?.focus({ preventScroll: true }), spot === null || node.current?.setSelectionRange(spot, spot)))
        }
        useCarry(id, () => isFocused.current && { typed: typed?.isBroken ? null : typed, was: isFocused, spot: node.current?.selectionEnd ?? null }, got)
        useEffect(() => () => left.current(), [])
        useEffect(() => void (isFocused.current || setTyped(null)), [held])
        return <As ref={node} value={typed?.text ?? held} onChange={onChange} onFocus={() => ((isFocused.current = true), (isKeyed.current = false))} onBlur={onBlur} onKeyDown={(e: any) => ((isKeyed.current = true), As === _Input && e.key === 'Enter' && e.currentTarget.blur())} {...rest} />
}

const _Field = ({ id = '', name, kind = 'text', options = '', value, onCommit, item, blank, children, ...rest }: Props) => {
        const { draft = {}, lacks = [] } = useSnap()
        const held: string = value ?? draft[name] ?? ''
        const turn = useTurn(id)
        const send = (next: string, was?: { text: string }) => (onCommit ? onCommit(next, [], was) : void fire(AREA, { type: 'input', name, value: next }))
        const [shown, put] = useSent(held, (next) => send(next, kind === 'multi' ? { text: shown } : undefined))
        const marks = { 'data-part': 'form-field', 'data-kind': kind, 'data-name': name, 'data-lack': lacks.includes(name), title: rest.placeholder, 'aria-label': rest.placeholder ?? name }
        const choice = (option: string, type: string, isOn: boolean, next: string) => (
                <label key={option} data-part="form-option" data-on={isOn} className={item}>
                        <input type={type} name={name} checked={isOn} onChange={() => put(next)} onClick={() => type === 'radio' && isOn && put('')} />
                        <span>{option}</span>
                </label>
        )
        const hint = (isEmpty: boolean) => rest.placeholder && <span data-part="form-hint" style={{ color: 'GrayText', alignSelf: 'center', visibility: isEmpty ? 'visible' : 'hidden' }}>{rest.placeholder}</span>
        const tone = (color: string) => (shown ? undefined : { color })
        if (children) return <div {...marks} role="group" {...rest}>{children}</div>
        if (_FIXED.includes(kind)) return <span {...marks} {...rest}>{stampedOf(held, kind)}</span>
        if (kind === 'check') return <label data-part="form-check" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><input {...marks} type="checkbox" checked={isOn(shown)} onChange={(e) => put(e.target.checked ? 'true' : '')} {...rest} />{hint(true)}</label>
        if (kind === 'radio') return <div {...marks} role="radiogroup" {...rest}>{_choices(options, shown ? [shown] : []).map((option) => choice(option, 'radio', shown === option, option))}{hint(!shown)}</div>
        if (kind === 'multi') return <div {...marks} role="group" {...rest}>{_choices(options, _picked(shown)).map((option) => choice(option, 'checkbox', _picked(shown).includes(option), _toggled(shown, option)))}{hint(!_picked(shown).length)}</div>
        if (kind === 'select')
                return (
                        <select {...marks} value={shown} onChange={(e) => put(e.target.value)} style={tone('GrayText')} {...rest}>
                                <option value="" hidden={!shown} disabled={!shown} style={tone('FieldText')}>
                                        {shown ? blank : rest.placeholder}
                                </option>
                                {_choices(options, shown ? [shown] : []).map((option) => (
                                        <option key={option} value={option} style={tone('FieldText')}>
                                                {option}
                                        </option>
                                ))}
                        </select>
                )
        if (kind === 'long') return <_Typed key={turn} id={id} as="textarea" held={held} send={send} {...marks} {...rest} />
        if (onCommit) return <_Typed key={turn} id={id} type={_typeOf(kind, held)} held={held} send={send} {...marks} {...rest} />
        return <_Input {...marks} type={_typeOf(kind, held)} value={held} onChange={(e: any) => send(e.target.value)} {...rest} />
}

const _Done = ({ children, ...rest }: Props) => (useSnap().sent ? <div data-part="form-done" {...rest}>{children}</div> : null)

export const Form = Object.assign(_Form, { Field: _Field, Label: part('form-label', 'label'), Submit: part('form-submit', 'button'), Done: _Done })
