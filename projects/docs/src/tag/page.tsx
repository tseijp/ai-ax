import Link from '@docusaurus/Link'
import { useDoc } from '@docusaurus/plugin-content-docs/client'
import { translate } from '@docusaurus/Translate'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'

const OPEN = translate({ id: 'ax.lead.open', message: 'を開く' })

const START = translate({ id: 'ax.start.title', message: 'folder から、はじめる。' })

const NOTE = translate({ id: 'ax.start.note', message: '一度入れば、6 つすべてで使えます。' })

const LOGIN = translate({ id: 'ax.start.login', message: 'ログイン' })

const NEXT = translate({ id: 'ax.pager.next', message: '次へ' })

const BACK = translate({ id: 'ax.pager.back', message: '前へ' })

export const Scene = ({ children }: any) => (
        <section className="ax-scene" {...{ drawable: '' }}>
                {children}
        </section>
)

export const Lead = ({ mix, site, children }: any) => (
        <header className="ax-lead" {...{ drawable: '' }}>
                <p className="ax-lead-mix">{mix}</p>
                {children}
                <a className="ax-go" href={'https://' + site}>
                        {site}
                        <span>{OPEN}</span>
                </a>
        </header>
)

export const Go = () => {
        const { siteConfig } = useDocusaurusContext()
        return (
                <a className="ax-go" href={siteConfig.customFields!.login as string}>
                        {LOGIN}
                </a>
        )
}

export const Start = () => (
        <section className="ax-start" {...{ drawable: '' }}>
                <h2>{START}</h2>
                <p>{NOTE}</p>
                <Go />
        </section>
)

const Turn = ({ to, label }: any) => {
        if (!to) return <span />
        return (
                <Link to={to.permalink}>
                        <span>{label}</span>
                        <strong>{to.title}</strong>
                </Link>
        )
}

export const Pager = () => {
        const { metadata } = useDoc()
        return (
                <nav className="ax-pager" {...{ drawable: '' }}>
                        <Turn to={metadata.previous} label={BACK} />
                        <Turn to={metadata.next} label={NEXT} />
                </nav>
        )
}
