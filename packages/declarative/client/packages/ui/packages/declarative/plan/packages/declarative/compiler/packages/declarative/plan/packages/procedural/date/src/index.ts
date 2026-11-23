const _DAY = 86400000

const _of = (iso: string) => new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)))

export const iso = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const addDays = (from: string, count: number) => iso(new Date(_of(from).getTime() + count * _DAY + _DAY / 2))

export const addMonths = (from: string, count: number) => iso(new Date(_of(from).getFullYear(), _of(from).getMonth() + count, 1))

export const monday = (from: string) => addDays(from, -((_of(from).getDay() + 6) % 7))

export const shifted = (from: string, view: string, sign: number) => (view === 'month' ? addMonths(from, sign) : addDays(from, sign * (view === 'day' ? 1 : 7)))

export const daysOf = (from: string, view: string) => {
        const start = view === 'day' ? from : monday(view === 'month' ? `${from.slice(0, 7)}-01` : from)
        return Array.from({ length: view === 'day' ? 1 : view === 'month' ? 42 : 7 }, (_, at) => addDays(start, at))
}
