const _TEXT = String.raw`("(\\(["\\/bfnrt]|u[0-9a-fA-F]{4})|[^"\\\u0000-\u001f])*"|null)`

const _LIST = new RegExp(String.raw`^\s*\[\s*(${_TEXT}\s*(,\s*${_TEXT}\s*)*)?\]\s*$`)

export const optionsOf = (text: string) => text.split(text.includes(',') ? ',' : /[、，،]/).map((found) => found.trim()).filter(Boolean).join('\n')

export const listOf = (text: string, kind = ''): string[] => {
        if (_LIST.test(text)) return JSON.parse(text).map((found: string | null) => found ?? '')
        return kind === 'multi' ? optionsOf(text).split('\n').filter(Boolean) : text === '' ? [] : [text]
}

export const isOn = (text: string) => /^(true|1)$/i.test(text)

const _UTC = /^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/

export const stampedOf = (text: string, kind: string) => {
        if (kind === 'multi') return listOf(text, kind).join(', ')
        if (kind === 'check' && /^(true|false|1|0)$/i.test(text)) return isOn(text) ? '☑' : '☐'
        return ['created', 'updated'].includes(kind) && _UTC.test(text) ? new Date(text).toLocaleString('sv-SE').slice(0, 16) : text
}

const _DATE = /^([12]\d{3})[-/年](\d\d?)(?!\d)(?:\D(\d\d?))?(?:\D+(\d\d?))?/

export const rankOf = (text: string) => {
        const plain = text.normalize('NFKC')
        const [, year, month, day = 0, hour = 0] = plain.match(_DATE) ?? []
        return year ? (Number(year) * 12 + Number(month)) * 31 + Number(day) + Number(hour) / 24 : Number(plain.replace(/[,¥$%円\s]/g, '') || NaN)
}
