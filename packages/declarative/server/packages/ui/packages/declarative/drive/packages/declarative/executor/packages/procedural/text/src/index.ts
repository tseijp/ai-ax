const _SPAN = 3

const _HEAD = 4096

const _lined = (lines: string[], from: number) => lines.map((line, at) => `${from + at + 1}→${line}`).join('\n')

const _snippet = (text: string, start: number, end: number) => {
        const lines = text.split('\n')
        const head = text.slice(0, start).split('\n').length - 1
        const foot = text.slice(0, end).split('\n').length - 1
        const from = Math.max(0, head - _SPAN)
        return _lined(lines.slice(from, Math.min(lines.length, foot + _SPAN + 1)), from)
}

export const isBinary = (text: string) => text.slice(0, _HEAD).includes('\0')

export const shown = (text: string, max: number, isRaw: boolean) => {
        const head = text.length <= max ? text : text.slice(0, max)
        return { content: isRaw ? head : _lined(head.split('\n'), 0), truncated: head.length < text.length }
}

export const spliced = (text: string, old: string, next: string) => {
        const start = text.indexOf(old)
        const count = start < 0 ? 0 : text.split(old).length - 1
        const made = count === 1 ? text.slice(0, start) + next + text.slice(start + old.length) : text
        return { count, text: made, diff: count === 1 ? _snippet(made, start, start + next.length) : '' }
}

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
