type Props = Record<string, any>

const _SCHEME = /^(?:https?:|mailto:|tel:|[/#?]|$)/i

const _MAIL = /^[^\s/:@]+@[^\s/:@]+$/

export const hrefOf = (link: string) => (_SCHEME.test(link) ? link : `${_MAIL.test(link) ? 'mailto:' : 'https://'}${link}`)

const _TUBE = /^https?:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11}).*$/i

export const frameOf = ({ url, code }: Props) => {
        if (!url) return { srcDoc: code, sandbox: 'allow-scripts allow-popups allow-forms' }
        const link = hrefOf(url)
        return { src: /^https?:/i.test(link) ? link.replace(_TUBE, 'https://www.youtube.com/embed/$1') : '' }
}

export const Link = ({ href, children, ...rest }: Props) => (
        <a data-part="link" href={hrefOf(href ?? '') || undefined} rel="noopener noreferrer" {...rest}>
                {children ?? href}
        </a>
)
