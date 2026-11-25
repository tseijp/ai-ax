import { normalize } from '@ai-ax/server-ui-drive-share'

export type Field = [fix: (value: any) => any, isValid: (value: any) => boolean]

const _text = (value: any) => (typeof value === 'string' ? value : '')

export const PATH: Field = [normalize, (value) => value !== '']

export const DIR: Field = [(value) => normalize(value ?? ''), (value) => typeof value === 'string']

export const NAME: Field = [(value) => _text(value).replace(/^\.+/, '').replace(/\//g, ''), (value) => value.length <= 255 && !/\p{Cc}/u.test(value)]

export const WORD: Field = [_text, (value) => /^[\w-]{1,32}$/.test(value)]

export const WORDS: Field = [(value) => (Array.isArray(value) ? value : []), (value) => value.every((name: any) => WORD[1](name))]

export const TEXT: Field = [_text, () => true]
