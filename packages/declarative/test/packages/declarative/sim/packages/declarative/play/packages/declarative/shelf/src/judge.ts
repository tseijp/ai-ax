import type { Json, Shelf, Texts } from './types.ts'

type Pair = [want: Json, found: Json]

type Judge = (input: any, reply: any, was: Shelf, now: Shelf) => Pair

const _MIMES: Record<string, string> = { md: 'text/markdown', js: 'text/javascript', json: 'application/json', csv: 'text/csv', html: 'text/html' }

const _QUIET = ['create_file', 'move_file', 'rename_file', 'restore_file', 'toggle_pin']

const _keyOf = (it: string) => it.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')

const _MARKS: Record<string, string> = { '**/': '(?:.*/)?', '**': '.*', '*': '[^/]*', '?': '[^/]' }

const _matched = (pattern: string, { texts }: Shelf) => {
        const made = pattern.split(/(\*\*\/|\*\*|\*|\?)/).map((it) => _MARKS[it] ?? _keyOf(it)).join('')
        return Object.keys(texts).filter((path) => !path.startsWith('.') && new RegExp(`^${pattern ? made : '.*'}$`, 'su').test(path))
}

const _isText = (texts: Texts, path: string) => Object.hasOwn(texts, path) && !texts[path][3]

const _heldOf = (texts: Texts) => Object.values(texts).map(([text]) => text).filter(Boolean).sort()

const _restOf = (texts: Texts, path: string) => Object.keys(texts).filter((it) => it !== path).sort().map((it) => [it, texts[it][0]])

const _changed = ({ path }: any, text: string, was: Shelf, now: Shelf): Pair => {
        const [want, found] = [_MIMES[path.split('.').pop()] ?? 'text/plain', now.texts[path] ?? ['', '']]
        return [[text, want, _restOf(was.texts, path)], [found[0], found[1].split(';')[0], _restOf(now.texts, path)]]
}

const _still = (reply: any, was: Shelf, now: Shelf): Pair => [[reply.error, _restOf(was.texts, '')], [reply.error, _restOf(now.texts, '')]]

const _LIMIT = 5_242_880

const _faultOf = (path: string, size = 0) => {
        const names = path.split('/').filter((it) => it && it !== '.')
        if (names.length === 0 || names.some((it) => it.startsWith('.'))) return 'invalid_path'
        return size > _LIMIT ? 'too_large' : ''
}

const _JUDGES: Record<string, Judge> = {
        read_file: ({ path, raw }, reply, { texts }) => {
                if (_faultOf(path)) return [_faultOf(path), reply.error]
                if (!_isText(texts, path)) return [true, Boolean(reply.error)]
                const [text] = texts[path]
                return [raw ? text : text.split('\n').map((it, at) => `${at + 1}→${it}`).join('\n'), reply.content]
        },
        write_file: ({ path, content, etag }, reply, was, now) => {
                const fault = _faultOf(path, content.length)
                if (fault) return [[fault, _restOf(was.texts, '')], [reply.error, _restOf(now.texts, '')]]
                if (was.texts[path]?.[3]) return [['binary_file', _restOf(was.texts, '')], [reply.error, _restOf(now.texts, '')]]
                if (etag && etag !== (was.texts[path]?.[2] ?? etag)) return [['etag_mismatch', _restOf(was.texts, '')], [reply.error ?? null, _restOf(now.texts, '')]]
                if (reply.error) return _still(reply, was, now)
                const [want, found] = _changed(reply, content, was, now)
                return [[want, !Object.hasOwn(was.texts, reply.path), new TextEncoder().encode(content).length], [found, reply.created, reply.size]]
        },
        edit_file: ({ path, old_string, new_string }, reply, was, now) => {
                if (_faultOf(path) || !old_string) return [['invalid_path', _restOf(was.texts, '')], [reply.error, _restOf(now.texts, '')]]
                if (!_isText(was.texts, path)) return [[true, _restOf(was.texts, '')], [Boolean(reply.error), _restOf(now.texts, '')]]
                const parts = was.texts[path][0].split(old_string)
                const error = parts.length < 2 ? 'string_not_found' : 'multiple_matches'
                if (parts.length !== 2) return [[error, ...(_still(reply, was, now)[0] as Json[]).slice(1)], _still(reply, was, now)[1]]
                return reply.error ? ['', reply.error] : _changed(reply, parts.join(new_string), was, now)
        },
        glob_files: ({ pattern }, reply, was) => {
                const sizeOf = (path: string) => new TextEncoder().encode(was.texts[path][0]).length
                return [_matched(pattern, was).map((path) => `${path} ${sizeOf(path)}`).sort(), reply.files.map((it: any) => `${it.path} ${it.size}`).sort()]
        },
        grep_files: ({ pattern, glob = '' }, reply, was) => {
                const lines = _matched(glob, was).flatMap((path) => was.texts[path][0].split('\n').map((it, at) => [path, at + 1, it]))
                return [lines.filter(([, , it]) => new RegExp(pattern).test(it as string)).map((it) => it.join(':')).sort(), [...reply.matches].sort()]
        },
}

export const judgedOf = (form: string, input: any, reply: any, was: Shelf, now: Shelf): Pair | null => {
        if (_QUIET.includes(form)) return [_heldOf(was.texts), _heldOf(now.texts)]
        return Object.hasOwn(_JUDGES, form) ? _JUDGES[form](input, reply, was, now) : null
}
