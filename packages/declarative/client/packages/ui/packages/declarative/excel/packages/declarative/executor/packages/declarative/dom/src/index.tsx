import { fire, useSnap } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-excel-share'

type Props = Record<string, any>

const _stop = (e: any) => e.stopPropagation()

const _Filter = ({ col, value, children, ...rest }: Props) => {
        const { filterCol, filterVal } = useSnap()
        return <button data-part="excel-filter" data-on={filterCol === col && filterVal === value} onClick={(e) => (_stop(e), void fire(AREA, { type: 'filter', col, value }))} {...rest}>{children}</button>
}

const _Sort = ({ col, children, ...rest }: Props) => {
        const { sortCol, sortDir } = useSnap()
        return <button data-part="excel-sort" data-on={sortCol === col} data-dir={sortCol === col ? sortDir : ''} onClick={(e) => (_stop(e), void fire(AREA, { type: 'sort', col }))} {...rest}>{children}</button>
}

const _Shown = ({ col, children, ...rest }: Props) => <button data-part="excel-shown" data-on={(useSnap().shown ?? []).includes(col)} onClick={(e) => (_stop(e), void fire(AREA, { type: 'shown', col }))} {...rest}>{children}</button>

const _Clear = ({ name, children, ...rest }: Props) => <button data-part="excel-clear" onClick={(e) => (_stop(e), void fire(AREA, { type: 'clear', key: name }))} {...rest}>{children}</button>

const _Value = ({ kind = 'text', value = '', asset = '', ...rest }: Props) => {
        if (kind === 'image') return value ? <img data-part="excel-value" data-kind={kind} src={asset + value} alt="" {...rest} /> : null
        if (kind === 'link') return <a data-part="excel-value" data-kind={kind} href={value} target="_blank" rel="noopener noreferrer" {...rest}>{value}</a>
        if (kind === 'check') return <input data-part="excel-value" data-kind={kind} type="checkbox" readOnly checked={value === 'true'} {...rest} />
        return <span data-part="excel-value" data-kind={kind} {...rest}>{value}</span>
}

export const Excel = { Filter: _Filter, Sort: _Sort, Shown: _Shown, Clear: _Clear, Value: _Value }
