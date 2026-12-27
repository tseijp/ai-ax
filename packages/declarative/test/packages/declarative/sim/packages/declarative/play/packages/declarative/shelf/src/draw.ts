import type { Json, Shelf } from './types.ts'

type Draw = (shelf: { dirs: string[]; paths: string[]; trash: string[]; texts: Shelf['texts'] }, dice: number[], words: string[]) => Record<string, Json>

const _EXTS = ['.md', '.js', '.json', '.csv', '.html', '.txt', '']

const _ODDS = ['', '..', '../a.md', '.a/b.md', 'a/../b.md', './']

const _HUGE = 5_242_881

const _pick = <T>(list: T[], die: number): T => list[Math.floor(die * list.length)]

const _cut = (text: string, from: number, size: number) => {
        const all = [...text]
        const at = Math.floor(from * all.length)
        return all.slice(at, at + 1 + Math.floor(size * 6)).join('')
}

const _patternOf = (path: string, [kind, at]: number[]) => {
        const [names, ext] = [path.split('/'), path.split('.').pop()!]
        const spot = Math.floor(at * [...path].length)
        const forms = [path, `**/*.${ext}`, `*.${ext}`, [...names.slice(0, -1), '*'].join('/'), `${path.slice(0, 2)}**`, [...path].map((it, nth) => (nth === spot && it !== '/' ? '?' : it)).join(''), '']
        return _pick(forms, kind)
}

const _DRAWS: Record<string, Draw> = {
        write_file: ({ dirs, paths, texts }, [isOld, at, dir, ext, size, name, odd], words) => {
                if (odd < 0.06) return { path: _pick(_ODDS, at), content: words[0] }
                if (odd > 0.98) return { path: _pick(['a.md', ...paths], at), content: 'a'.repeat(_HUGE) }
                const head = _pick(['', ...dirs], dir)
                const made = `${head}${words[0].replace(/[/\n]/g, '').slice(0, 8)}${Math.floor(name * 90)}${_pick(_EXTS, ext)}`
                const path = isOld < 0.4 && paths.length > 0 ? _pick(paths, at) : made
                const etag = Object.hasOwn(texts, path) && isOld < 0.2 ? { etag: isOld < 0.05 ? words[0] : texts[path][2] } : {}
                return { path, content: words.slice(0, 1 + Math.floor(size * words.length)).join('\n'), ...etag }
        },
        read_file: ({ paths }, [at, raw, odd]) => ({ path: _pick(odd < 0.1 ? _ODDS : paths, at), ...(raw < 0.5 ? { raw: true } : {}) }),
        edit_file: ({ paths, texts }, [at, from, size, isOdd], words) => {
                const path = _pick(paths, at)
                if (isOdd > 0.95) return { path: _pick(_ODDS, at), old_string: words[0], new_string: words[1] }
                return { path, old_string: isOdd < 0.1 ? '' : (isOdd < 0.2 ? '' : _cut(texts[path][0], from, size)) || words[0], new_string: words[1] }
        },
        glob_files: ({ paths }, [at, ...rest]) => ({ pattern: _patternOf(_pick(paths, at), rest) }),
        grep_files: ({ paths, texts }, [at, from, size, isIn, ...rest], words) => {
                const [path, near] = [_pick(paths, at), _pick(paths, from)]
                const word = _cut(_pick(texts[path][0].split('\n'), from), from, size) || words[0]
                return { pattern: word.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&'), ...(isIn < 0.5 ? { glob: _patternOf(near, rest) } : {}) }
        },
        restore_file: ({ trash }, [at]) => ({ id: _pick(trash, at) }),
}

export const drawnOf = (form: string, { files, texts }: Shelf, dice: number[], words: string[]): Record<string, Json> | null => {
        const [trash, open] = [files.filter((it) => it.startsWith('.')), files.filter((it) => !it.startsWith('.'))]
        const paths = open.filter((it) => Object.hasOwn(texts, it))
        const isBare = form === 'restore_file' ? trash.length === 0 : form !== 'write_file' && paths.length === 0
        return !isBare && Object.hasOwn(_DRAWS, form) ? _DRAWS[form]({ dirs: open.filter((it) => it.endsWith('/')), paths, trash, texts }, dice, words) : null
}
