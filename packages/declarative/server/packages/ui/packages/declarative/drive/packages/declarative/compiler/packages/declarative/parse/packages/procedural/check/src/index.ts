import { MAX_PATH, normalize } from '@ai-ax/server-ui-drive-share'

export type Field = [fix: (value: any) => any, isValid: (value: any) => boolean]

const _TEXT = 'text/plain;charset=utf-8'

const _TYPES: Record<string, string> = {
        html: 'text/html;charset=utf-8',
        htm: 'text/html;charset=utf-8',
        svg: 'image/svg+xml;charset=utf-8',
        css: 'text/css;charset=utf-8',
        js: 'text/javascript;charset=utf-8',
        mjs: 'text/javascript;charset=utf-8',
        json: 'application/json;charset=utf-8',
        md: 'text/markdown;charset=utf-8',
        csv: 'text/csv;charset=utf-8',
        xml: 'application/xml;charset=utf-8',
        yaml: 'text/yaml;charset=utf-8',
        yml: 'text/yaml;charset=utf-8',
}

const _text = (value: any) => (typeof value === 'string' ? value : '')

const _part = (text: string) => text.replace(/[.+^$()|[\]{}\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]')

const _open = (path: any) => (normalize(path).split('/').some((seg) => seg.startsWith('.')) ? '' : normalize(path))

const _size = (max: number): Field => [(value) => (Number.isInteger(value) && value > 0 ? Math.min(value, max) : max), () => true]

export const PATH: Field = [normalize, (value) => value !== '']

export const DIR: Field = [(value) => normalize(value ?? ''), (value) => typeof value === 'string']

export const FILE: Field = [_open, (value) => typeof value === 'string']

export const NAME: Field = [(value) => _text(value).replace(/^\.+/, '').replace(/\//g, ''), (value) => value.length <= 255 && !/\p{Cc}/u.test(value)]

export const WORD: Field = [_text, (value) => /^[\w-]{1,32}$/.test(value)]

export const WORDS: Field = [(value) => (Array.isArray(value) ? value : []), (value) => value.every((name: any) => WORD[1](name))]

export const TEXT: Field = [_text, () => true]

export const FLAG: Field = [(value) => value === true, () => true]

export const FRESH: Field = [(value) => value !== false, () => true]

export const STACK: Field = [(value) => (value === 'redo' ? 'redo' : 'undo'), () => true]

export const SIZE = _size

export const mimeOf = (path: string): string => _TYPES[(path.split('.').pop() ?? '').toLowerCase()] ?? _TEXT

export const sourceOf = (glob: string): string => {
        const isAll = glob === '' || glob.length > MAX_PATH
        if (isAll) return '^[\\s\\S]*$'
        return `^${glob.split('**').map(_part).join('.*').replace(/\.\*\//g, '(?:.*/)?')}$`
}
