export const DOW = ['日', '月', '火', '水', '木', '金', '土']
export const EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thur', 'Fri', 'Sat']
export const two = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
export const fromIso = (s: string) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))
export const addDays = (s: string, n: number) => iso(new Date(fromIso(s).getTime() + n * 86400000))
export const addMonths = (s: string, n: number) => {
        const d = fromIso(s)
        d.setDate(1)
        d.setMonth(d.getMonth() + n)
        return iso(d)
}
export const todayIso = () => iso(new Date())
export const dow = (s: string) => fromIso(s).getDay()
export const monday = (s: string) => addDays(s, -((dow(s) + 6) % 7))
export const monthDays = (s: string) => new Date(+s.slice(0, 4), +s.slice(5, 7), 0).getDate()
export const sameMonth = (a: string, b: string) => a.slice(0, 7) === b.slice(0, 7)
export const dayOf = (s: string) => +s.slice(8, 10)
export const monthOf = (s: string) => +s.slice(5, 7)
export const yearOf = (s: string) => +s.slice(0, 4)
export const md = (s: string) => `${monthOf(s)}月${dayOf(s)}日`
export const jpDate = (s: string) => `${yearOf(s)}年 ${monthOf(s)}月 ${dayOf(s)}日`
export const jpMonth = (s: string) => `${yearOf(s)}年 ${monthOf(s)} 月`
export const jpDow = (s: string) => `${md(s)} (${DOW[dow(s)]}曜日)`
export const fmtHour = (h: number) => `${Math.floor(h)}:${two(Math.round((h % 1) * 60))}`
export const parseHour = (t: string) => {
        const [h, m] = t.split(':').map(Number)
        return (h || 0) + (m || 0) / 60
}
export const ampm = (h: number) => `${((Math.floor(h) + 11) % 12) + 1} ${Math.floor(h) < 12 ? 'AM' : 'PM'}`
export const diffDays = (s: string) => Math.round((fromIso(s).getTime() - fromIso(todayIso()).getTime()) / 86400000)
export const daysBetween = (a: string, b: string) => Math.round((fromIso(b).getTime() - fromIso(a).getTime()) / 86400000)
export const occurs = (e: { date: string; end?: string; repeat?: string; trashed?: boolean }, day: string) => {
        if (e.trashed || !e.date) return false
        if (e.date === day) return true
        if (e.end && day > e.date && day <= e.end) return true
        if (!e.repeat || e.repeat === '繰り返さない' || day < e.date) return false
        if (e.repeat === '毎日') return true
        if (e.repeat.includes('平日')) return dow(day) >= 1 && dow(day) <= 5
        return dow(day) === dow(e.date)
}
export const dateOnly = (v: string) => (v.length >= 10 ? v.slice(0, 10) : '')
export const timeOf = (v: string) => (v.length >= 16 && v[10] === 'T' ? parseHour(v.slice(11, 16)) : -1)
