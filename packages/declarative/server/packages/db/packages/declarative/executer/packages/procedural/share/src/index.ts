const _BOOT = ['pull', 'open', 'stat', 'unless', 'if', 'jump', 'say', 'fail']

const _quote = (name: any) => `"${String(name).replace(/"/g, '""')}"`

const _literal = (name: any) => `'${String(name).replace(/'/g, "''")}'`

const _each = (name: any, at: number, shape: string) => shape.replace(/[%#@]/g, (token) => (token === '%' ? _literal(name) : token === '#' ? _quote(name) : String(at)))

const _nameOf = (found: any): string => (Array.isArray(found) ? (found[0] ?? []).map((name: any, at: number) => _each(name, at, String(found[1]))).join('') : _quote(found))

export const isBoot = (name: string) => _BOOT.includes(name)

export const textOf = (text: string, names: Record<string, any> = {}): string => text.replace(/"\$(\w+)"/g, (_, key) => _nameOf(names[key]))

export const paramsOf = (params: any[] = []): any[] => params.map((param) => (typeof param === 'boolean' ? Number(param) : param !== null && typeof param === 'object' && !(param instanceof Uint8Array) ? JSON.stringify(param) : (param ?? null)))

export const keyOf = (parts: any): string => (Array.isArray(parts) ? parts.join('') : String(parts))

export const tagOf = (parts: any): string => keyOf(parts).toLowerCase()

export const toTrace = (addr: number, name: string, operands: any[], value: any) => [addr, name, ...operands, Array.isArray(value) ? value.length : value === undefined ? null : 1]
