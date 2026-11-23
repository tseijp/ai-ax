export const PAGE = 4096

export const CHUNK = 512

export const LIMIT = 8192

export const SWAP = 2048

export const ROWS = 100

export const WIDTH = '4'

export const HEAD = CHUNK * PAGE

export const BUDGET = 10000

export const OPS = ['pull', 'open', 'begin', 'commit', 'sql', 'read', 'view', 'refresh', 'drop', 'fill', 'set', 'undo', 'redo', 'forget', 'push', 'merge', 'unless', 'fail']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))
