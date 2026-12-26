import Google from '@auth/core/providers/google'
import { decode, encode } from '@auth/core/jwt'
import { getAuthUser, initAuthConfig } from '@hono/auth-js'
import { env } from 'hono/adapter'
import { trustOf } from '@ai-ax/share'

export interface AuthConfig {
        name?: string
        salt?: string
        maxAge?: number
        providers?: any[]
        adapter?: (env: any) => any
        secret?: (env: any) => string
        domain?: (env: any) => string
        own?: (input: { env: any; sub: string; path: string }) => Promise<string> | string
}

const _SALT = 'authjs.mcp-token'

const _MAX_AGE = 60 * 60

export const createAuth = (config: AuthConfig) => {
        const _salt = () => config.salt ?? `${_SALT}.${config.name ?? ''}`
        const _secret = (c: any): string => config.secret?.(env<any>(c)) ?? env<any>(c).AUTH_SECRET
        const _allow = async (c: any, sub: string): Promise<string> => {
                if (!sub) return ''
                if (config.adapter) return (await config.adapter(env<any>(c)).getUser?.(sub)) ? sub : ''
                return sub
        }
        const _init = initAuthConfig((c) => {
                const _share = String(config.domain?.(c.env) ?? '')
                const _dot = _share.indexOf('.')
                const _isShared = _dot >= 0 && new URL(c.req.url).host.endsWith(_share)
                const _tag = _share.slice(0, _dot)
                const _cookies = { sessionToken: { ...(_tag ? { name: `authjs.session-token${_tag}` } : {}), options: { domain: _share.slice(_dot) } } }
                const _providers = config.providers ?? [Google({ clientId: c.env.GOOGLE_CLIENT_ID, clientSecret: c.env.GOOGLE_CLIENT_SECRET })]
                return { ...(config.adapter ? { adapter: config.adapter(c.env) } : {}), providers: _providers, secret: _secret(c), session: { strategy: 'jwt' }, ...(_isShared ? { cookies: _cookies } : {}) }
        })
        const owner = async (c: any, who: string, path: string): Promise<string> => {
                if (!who) return ''
                return config.own ? String((await config.own({ env: env(c), sub: who, path })) || '') : who
        }
        return {
                async sub(c: any): Promise<string> {
                        if (c.get('aiaxSub') !== undefined) return c.get('aiaxSub')
                        const _found = await _allow(c, (await getAuthUser(c))?.token?.sub ?? '')
                        c.set('aiaxSub', _found)
                        return _found
                },
                owner,
                init: (c: any) => new Promise<void>((done) => void _init(c, async () => done())),
                key: (c: any) => trustOf(_secret(c)),
                async mint(c: any, who: string, path: string): Promise<string> {
                        if (!(await owner(c, who, path))) return ''
                        return encode<any>({ token: { sub: who, path }, secret: _secret(c), salt: _salt(), maxAge: config.maxAge ?? _MAX_AGE })
                },
                async grant(c: any) {
                        const _token = (c.req.header('Authorization') ?? '').replace(/^Bearer\s+/i, '')
                        const _jwt: any = _token ? await decode<any>({ token: _token, secret: _secret(c), salt: _salt() }).catch(() => null) : null
                        return { sub: await _allow(c, _jwt?.sub ?? ''), path: String(_jwt?.path ?? '') }
                },
        }
}
