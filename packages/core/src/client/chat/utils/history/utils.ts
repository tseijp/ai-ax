export const weave = (talks: any[], tools: any[]) =>
        talks.map((t, i) => {
                const next = talks[i + 1]?.seq ?? Infinity
                return { ...t, names: tools.filter((o) => o.seq > t.seq && o.seq < next).map((o) => o.name) }
        })
export const caption = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, 40)
export const ago = (at: string | number) => {
        const s = Math.max(0, (Date.now() - new Date(at).getTime()) / 1000)
        if (s < 60) return 'たった今'
        if (s < 3600) return `${Math.floor(s / 60)} 分前`
        if (s < 86400) return `${Math.floor(s / 3600)} 時間前`
        return `${Math.floor(s / 86400)} 日前`
}
