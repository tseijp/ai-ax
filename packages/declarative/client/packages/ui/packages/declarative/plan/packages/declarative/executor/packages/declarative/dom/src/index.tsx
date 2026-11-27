import { fire, part, useSnap } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-plan-share'
import type { ReactNode } from 'react'

type Props = Record<string, any>

const _HOURS = Array.from({ length: 24 }, (_, hour) => hour)

const _Days = ({ today = '', children, ...rest }: Props & { children: (day: { date: string; isToday: boolean; isMonth: boolean }) => ReactNode }) => {
        const { days = [], date = '' } = useSnap()
        return (
                <div data-part="plan-days" {...rest}>
                        {(days as string[]).map((day) => (
                                <div key={day} data-part="plan-day" data-today={day === today} onClick={() => void fire(AREA, { type: 'day', date: day })}>
                                        {children({ date: day, isToday: day === today, isMonth: day.slice(0, 7) === date.slice(0, 7) })}
                                </div>
                        ))}
                </div>
        )
}

const _Hours = ({ date, call, children, ...rest }: Props & { children: (hour: number) => ReactNode }) => (
        <div data-part="plan-hours" {...rest}>
                {_HOURS.map((hour) => (
                        <div key={hour} data-part="plan-hour" onClick={() => void fire(AREA, { type: 'cell', date, hour, call })}>
                                {children(hour)}
                        </div>
                ))}
        </div>
)

const _Shift = ({ dir, children, ...rest }: Props) => <button data-part="plan-shift" onClick={() => void fire(AREA, { type: 'shift', dir })} {...rest}>{children}</button>

const _View = ({ view, children, ...rest }: Props) => <button data-part="plan-view" data-on={(useSnap().view ?? 'week') === view} onClick={() => void fire(AREA, { type: 'view', view })} {...rest}>{children}</button>

export const Plan = Object.assign(part('plan'), { Days: _Days, Hours: _Hours, Shift: _Shift, View: _View, Event: part('plan-event') })
