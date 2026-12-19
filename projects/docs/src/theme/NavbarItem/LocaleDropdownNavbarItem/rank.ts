interface Row {
        talk: string[]
        land: string[]
}

const MARKS = /[\u{300}-\u{36f}]/gu

const GAPS = /[\s()（）,-]+/g

const PLACE = 1.5

// Intl が返さない別名
const ALIAS: Record<string, string> = {
        bn: 'Bengali',
        fil: 'Tagalog',
        hi: 'हिंदी',
        id: 'Bahasa',
        es: 'Castellano',
        'es-419': 'Castellano',
        'zh-Hans': 'Mandarin',
        'zh-Hant': 'Mandarin',
}

const fold = (text = '') => text.normalize('NFKD').replace(MARKS, '').toLowerCase().replace(GAPS, ' ').trim()

// 完全一致 0、先頭一致 1、単語の先頭一致 2、途中一致 3
const rankOf = (name: string, asked: string) => {
        if (name === asked) return 0
        if (name.startsWith(asked)) return 1
        if (name.includes(' ' + asked)) return 2
        if (name.includes(asked)) return 3
        return Infinity
}

const regionOf = (key: string) => new Intl.Locale(key).maximize().region ?? ''

// tongue の言葉での、言語と地域の名前
const namesIn = (tongue: string, keys: string[]) => {
        const talk = new Intl.DisplayNames([tongue], { type: 'language' })
        const land = new Intl.DisplayNames([tongue], { type: 'region' })
        return keys.map((key) => [talk.of(key), regionOf(key) && land.of(regionOf(key))])
}

const scoreOf = ({ talk, land }: Row, asked: string) => {
        const near = Math.min(...talk.map((name) => rankOf(name, asked)))
        const far = Math.min(...land.map((name) => rankOf(name, asked)))
        return Math.min(near, far + PLACE)
}

export const createRank = (keys: string[], given: string[][], now: string) => {
        let rows: Row[] | null = null

        const build = () => {
                const tongues = [...new Set([now, ...navigator.languages, 'en'])]
                const lists = tongues.map((tongue) => namesIn(tongue, keys))
                return keys.map((key, i) => {
                        const [own, home] = namesIn(key, [key])[0]
                        const talk = [key, ALIAS[key], ...given[i], own, ...lists.map((list) => list[i][0])]
                        const land = [regionOf(key), home, ...lists.map((list) => list[i][1])]
                        return { talk: talk.map(fold), land: land.map(fold) }
                })
        }

        // 先頭一致までの候補があればそれだけを、なければ途中一致を返す
        const find = (query: string) => {
                const asked = fold(query)
                if (!asked) return keys
                rows ??= build()
                const scores = rows.map((row) => scoreOf(row, asked))
                const limit = Math.min(...scores) < 3 ? 3 : 5
                const order = keys.map((_, i) => i).filter((i) => scores[i] < limit)
                return order.sort((a, b) => scores[a] - scores[b] || a - b).map((i) => keys[i])
        }

        return { find }
}
