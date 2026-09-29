const encode = (path: string) => path.split('/').filter(Boolean).map(encodeURIComponent).join('/')
export const gotoFile = (path: string, name = '', input: any = {}) => {
        const query = name ? `?do=${encodeURIComponent(name)}&arg=${encodeURIComponent(JSON.stringify(input))}` : ''
        location.href = `/${encode(path)}${query}`
}
export const runIntent = async (ai: any): Promise<string> => {
        const q = new URLSearchParams(location.search)
        const name = q.get('do') ?? ''
        if (name === '') return ''
        const input = JSON.parse(q.get('arg') || '{}')
        history.replaceState(null, '', location.pathname + location.hash)
        if (typeof ai[name] !== 'function') return `unknown intent: ${name}`
        await ai[name](input)
        return name
}
