import { useState } from 'react'
import { useLocation } from '@docusaurus/router'
import { useDocsSidebar } from '@docusaurus/plugin-content-docs/client'
import DocSidebar from '@theme/DocSidebar'
import { Window } from '../../../tag/window'
import type { ReactNode } from 'react'

interface LayoutProps {
        children: ReactNode
}

const DocRootLayout = ({ children }: LayoutProps) => {
        const sidebar = useDocsSidebar()
        const { pathname } = useLocation()
        const [isShut, setShut] = useState(false)
        const toggle = () => setShut(!isShut)
        const bar = sidebar && (
                <aside className="ax-bar" data-shut={isShut}>
                        <DocSidebar sidebar={sidebar.items} path={pathname} onCollapse={toggle} isHidden={isShut} />
                </aside>
        )
        return (
                <>
                        {bar}
                        <Window isWide={isShut || !sidebar}>{children}</Window>
                </>
        )
}

export default DocRootLayout
