const _FENCE = /```[\s\S]*?(```|$)/g

const _PARTS = /[A-Za-z][0-9A-Za-z]*(?: (?:[0-9]+ )*[A-Za-z][0-9A-Za-z]*)*|(?:(?![A-Za-z]).)+/g

const _clean = (line: string) => line.replace(/[^0-9A-Za-zぁ-んァ-ヴー一-龠々\s]/g, ' ').replace(/\s+/g, ' ').trim()

export const linesOf = (text: string, isDone: boolean): string[] => {
        const lines = text.replace(_FENCE, '').split('\n')
        return (isDone ? lines : lines.slice(0, -1)).map(_clean).filter((line) => line !== '')
}

export const partsOf = (lines: string[]): [text: string, lang: string][] =>
        lines
                .flatMap((line) => line.match(_PARTS) ?? [])
                .filter((part) => part.trim() !== '')
                .map((part) => [part, /^[A-Za-z]/.test(part) ? 'en-US' : 'ja-JP'])
