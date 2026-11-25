import Google from '@auth/core/providers/google'
import { decode, encode } from '@auth/core/jwt'
import { getAuthUser, initAuthConfig } from '@hono/auth-js'
import { env } from 'hono/adapter'
import { trustOf } from '@ai-ax/share'
import { AUTH_PATH } from '@ai-ax/hono-share'
import type { Config } from '@ai-ax/hono-share'

const _SALT = 'authjs.mcp-token'

const _MAX_AGE = 60 * 60

export const createAuth = (config: Config) => {
        const _salt = () => config.salt ?? `${_SALT}.${config.name ?? ''}`
        const _secret = (c: any): string => config.secret?.(env<any>(c)) ?? env<any>(c).AUTH_SECRET
        const _allow = async (c: any, sub: string): Promise<string> => {
                if (!sub) return ''
                if (config.adapter) return (await config.adapter(env<any>(c)).getUser?.(sub)) ? sub : ''
                return sub
        }
        const _init = initAuthConfig((c) => {
                const share = String(config.domain?.(c.env) ?? '')
                const dot = share.indexOf('.')
                const isShared = dot >= 0 && new URL(c.req.url).host.endsWith(share)
                const tag = share.slice(0, dot)
                const cookies = { sessionToken: { ...(tag ? { name: `authjs.session-token${tag}` } : {}), options: { domain: share.slice(dot) } } }
                const providers = config.providers ?? [Google({ clientId: c.env.GOOGLE_CLIENT_ID, clientSecret: c.env.GOOGLE_CLIENT_SECRET })]
                return { ...(config.adapter ? { adapter: config.adapter(c.env) } : {}), providers, secret: _secret(c), session: { strategy: 'jwt' }, ...(isShared ? { cookies } : {}) }
        })
        const sub = async (c: any): Promise<string> => {
                if (c.get('aiaxSub') !== undefined) return c.get('aiaxSub')
                const found = await _allow(c, (await getAuthUser(c))?.token?.sub ?? '')
                c.set('aiaxSub', found)
                return found
        }
        const owner = async (c: any, who: string, path: string): Promise<string> => {
                if (!who) return ''
                return config.own ? String((await config.own({ env: env(c), sub: who, path })) || '') : who
        }
        return {
                sub,
                owner,
                init: (c: any) => new Promise<void>((done) => void _init(c, async () => done())),
                key: (c: any) => trustOf(_secret(c)),
                async guard(c: any, isPage: boolean) {
                        const login = config.login?.(c) ?? `${AUTH_PATH}signin?callbackUrl=${encodeURIComponent(c.req.url)}`
                        if ((await config.open?.(c)) || (await sub(c))) return undefined
                        return isPage ? c.redirect(login) : c.text('Unauthorized', 401)
                },
                async mint(c: any, who: string, path: string): Promise<string> {
                        if (!(await owner(c, who, path))) return ''
                        return encode<any>({ token: { sub: who, path }, secret: _secret(c), salt: _salt(), maxAge: config.maxAge ?? _MAX_AGE })
                },
                async grant(c: any) {
                        const token = (c.req.header('Authorization') ?? '').replace(/^Bearer\s+/i, '')
                        const jwt: any = token ? await decode<any>({ token, secret: _secret(c), salt: _salt() }).catch(() => null) : null
                        return { sub: await _allow(c, jwt?.sub ?? ''), path: String(jwt?.path ?? '') }
                },
        }
}
