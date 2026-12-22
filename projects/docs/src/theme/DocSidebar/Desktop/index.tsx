import Link from '@docusaurus/Link'
import Translate, { translate } from '@docusaurus/Translate'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import Content from '@theme/DocSidebar/Desktop/Content'
import { Free } from '../../../tag/free'
import type { Props } from '@theme/DocSidebar/Desktop'

interface Navbar {
        title: string
}

const DocSidebarDesktop = ({ path, sidebar, onCollapse, isHidden }: Props) => {
        const { siteConfig } = useDocusaurusContext()
        const { title } = siteConfig.themeConfig.navbar as Navbar
        const open = translate({ id: 'ax.bar.open', message: 'Open menu' })
        const shut = translate({ id: 'ax.bar.shut', message: 'Close menu' })
        const label = isHidden ? open : shut
        return (
                <>
                        <div className="ax-head">
                                <Link className="ax-name" to="/">
                                        <span className="ax-icon ax-icon-folder" />
                                        <span>{title}</span>
                                </Link>
                                <button className="ax-round" type="button" onClick={onCollapse} aria-label={label}>
                                        <span className={isHidden ? 'ax-icon ax-icon-open' : 'ax-icon ax-icon-shut'} />
                                </button>
                        </div>
                        <Content path={path} sidebar={sidebar} className="ax-rows" />
                        <div className="ax-foot">
                                <div className="ax-store">
                                        <span className="ax-icon ax-icon-cloud" />
                                        <span><Translate id="ax.bar.store">STORAGE</Translate></span>
                                </div>
                                <div className="ax-meter" />
                                <p className="ax-free">
                                        <Free />
                                </p>
                                <Link className="ax-upgrade" to="/upgrade">
                                        <Translate id="ax.bar.upgrade">Upgrade</Translate>
                                </Link>
                        </div>
                </>
        )
}

export default DocSidebarDesktop
