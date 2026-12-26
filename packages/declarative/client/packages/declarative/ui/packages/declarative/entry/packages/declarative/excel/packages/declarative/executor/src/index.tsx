import { Util, fire, isOn, stop, useSnap } from '@ai-ax/client-share'

export const AREA = 'excel'

type Props = Record<string, any>

const _Filter = ({ col, value, children, ...rest }: Props) => {
        const { filterCol, filterVal } = useSnap()
        return <button data-part="excel-filter" data-on={filterCol === col && filterVal === value} onClick={(e) => (stop(e), void fire(AREA, { type: 'filter', col, value }))} {...rest}>{children}</button>
}

const _Sort = ({ col, children, ...rest }: Props) => {
        const { sortCol, sortDir } = useSnap()
        return <button data-part="excel-sort" data-on={sortCol === col} data-dir={sortCol === col ? sortDir : ''} onClick={(e) => (stop(e), void fire(AREA, { type: 'sort', col }))} {...rest}>{children}</button>
}

const _Shown = ({ col, children, ...rest }: Props) => <button data-part="excel-shown" data-on={(useSnap().shown ?? []).includes(col)} onClick={(e) => (stop(e), void fire(AREA, { type: 'shown', col }))} {...rest}>{children}</button>

const _Clear = ({ name, children, ...rest }: Props) => <button data-part="excel-clear" onClick={(e) => (stop(e), void fire(AREA, { type: 'clear', key: name }))} {...rest}>{children}</button>

const _Value = ({ kind = 'text', value = '', asset = '', ...rest }: Props) => {
        if (kind === 'image') return value ? <img data-part="excel-value" data-kind={kind} src={asset + value} alt="" {...rest} /> : null
        if (kind === 'link') return <Util.Link data-part="excel-value" data-kind={kind} href={value} target="_blank" {...rest} />
        if (kind === 'check') return <input data-part="excel-value" data-kind={kind} type="checkbox" readOnly checked={isOn(value)} {...rest} />
        return <span data-part="excel-value" data-kind={kind} {...rest}>{value}</span>
}

export const Excel = { Filter: _Filter, Sort: _Sort, Shown: _Shown, Clear: _Clear, Value: _Value }
