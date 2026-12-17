import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from '@docusaurus/router'
import { useDocsSidebar } from '@docusaurus/plugin-content-docs/client'
import DocSidebar from '@theme/DocSidebar'
import { press } from '../../../press'
import type { ReactNode } from 'react'

interface LayoutProps {
        children: ReactNode
}

const DocRootLayout = ({ children }: LayoutProps) => {
        const sidebar = useDocsSidebar()
        const { pathname } = useLocation()
        const [isShut, setShut] = useState(false)
        const ref = useRef<HTMLDivElement>(null)
        const isWide = isShut || !sidebar
        useLayoutEffect(() => {
                press.host(ref.current)
                return () => press.host(null)
        }, [])
        return (
                <>
                        {sidebar && (
                                <aside className="ax-bar" data-shut={isShut}>
                                        <DocSidebar sidebar={sidebar.items} path={pathname} onCollapse={() => setShut(!isShut)} isHidden={isShut} />
                                </aside>
                        )}
                        <div className="ax-slot">
                                <main className={isWide ? 'ax-window ax-wide' : 'ax-window'} ref={ref} tabIndex={-1}>
                                        {children}
                                </main>
                        </div>
                </>
        )
}

export default DocRootLayout
