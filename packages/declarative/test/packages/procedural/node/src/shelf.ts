const _sorted = (a: string, b: string) => (a < b ? -1 : 1)

export const createShelf = (kept: Map<string, any>, isLive: () => boolean) => {
        const _copied = (value: any) => (value instanceof Uint8Array ? value.slice() : value)
        const _pairsOf = (key: string | object, value: any) => (typeof key === 'string' ? [[key, value]] : Object.entries(key))
        return {
                get: async (key: string) => _copied(kept.get(key)),
                list: async ({ prefix }: { prefix: string }) => {
                        const _keys = [...kept.keys()].filter((key) => key.startsWith(prefix)).sort(_sorted)
                        return new Map(_keys.map((key) => [key, _copied(kept.get(key))]))
                },
                async put(key: string | object, value?: any) {
                        if (isLive()) _pairsOf(key, value).forEach(([name, it]) => kept.set(name, _copied(it)))
                },
                async delete(keys: string | string[]) {
                        if (isLive()) [keys].flat().forEach((key) => kept.delete(key))
                },
                setAlarm: async () => undefined,
                getAlarm: async () => null,
                deleteAlarm: async () => undefined,
        }
}
