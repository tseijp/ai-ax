const _HEAD = 4096

export const isBinary = (text: string) => text.slice(0, _HEAD).includes('\0')

export const matchesOf = (path: string, text: string, regex: RegExp, room: number) =>
        text
                .split('\n')
                .map((line, at) => (regex.test(line) ? `${path}:${at + 1}:${line}` : ''))
                .filter((line) => line !== '')
                .slice(0, room)

export const regexOf = (pattern: string): Promise<RegExp | null> =>
        Promise.resolve()
                .then(() => new RegExp(pattern))
                .catch(() => null)
