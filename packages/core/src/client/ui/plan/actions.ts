import { z } from 'zod'
import { addDays, addMonths, todayIso } from './utils/date'
import type { Ai } from 'ai-ax'
export interface PlanActions {
        set_view(input: { view: string }): Promise<string>
        set_date(input: { date: string }): Promise<string>
        shift_date(input: { dir: 'prev' | 'next' }): Promise<string>
}
export const actions = <T extends object>(a: Ai<T>): Ai<T & PlanActions> =>
        (a as any)
                .action('set_view', ({ view }: { view: string }, ai: any) => ((ai.view = view), `view: ${view}`), 'calendar view の期間を切り替える (day / week / month)', { view: z.enum(['day', 'week', 'month']) })
                .action('set_date', ({ date }: { date: string }, ai: any) => ((ai.date = date || todayIso()), `date: ${ai.date}`), 'calendar の表示基準日を設定する。空文字で今日', { date: z.string().describe('YYYY-MM-DD') })
                .action(
                        'shift_date',
                        ({ dir }: { dir: 'prev' | 'next' }, ai: any) => {
                                const n = dir === 'next' ? 1 : -1
                                const base = ai.date || todayIso()
                                ai.date = ai.view === 'day' ? addDays(base, n) : ai.view === 'week' ? addDays(base, n * 7) : addMonths(base, n)
                                return `date: ${ai.date}`
                        },
                        'calendar の表示期間を前後へ移動する (日 = ±1 日 / 週 = ±7 日 / 月 = ±1 月)',
                        { dir: z.enum(['prev', 'next']) },
                )
