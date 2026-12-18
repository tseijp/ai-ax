import Link from '@docusaurus/Link'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import Content from '@theme/DocSidebar/Desktop/Content'
import type { Props } from '@theme/DocSidebar/Desktop'

interface Fields {
        storage: string
}

interface Navbar {
        title: string
}

const DocSidebarDesktop = ({ path, sidebar, onCollapse, isHidden }: Props) => {
        const { siteConfig } = useDocusaurusContext()
        const { storage } = siteConfig.customFields as unknown as Fields
        const { title } = siteConfig.themeConfig.navbar as Navbar
        const label = isHidden ? 'メニューを開く' : 'メニューを閉じる'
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
                                        <span>STORAGE</span>
                                </div>
                                <div className="ax-meter" />
                                <p className="ax-free">{storage}</p>
                                <Link className="ax-upgrade" to="/upgrade">
                                        アップグレード
                                </Link>
                        </div>
                </>
        )
}

export default DocSidebarDesktop
