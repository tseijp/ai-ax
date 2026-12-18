import { useLayoutEffect } from 'react'
import { useLocation } from '@docusaurus/router'
import MDXContent from '@theme/MDXContent'
import { press } from '../../../press'
import type { ReactNode } from 'react'

interface LayoutProps {
        children: ReactNode
}

const DocItemLayout = ({ children }: LayoutProps) => {
        const { pathname } = useLocation()
        useLayoutEffect(() => press.reset(), [pathname])
        return (
                <article className="ax-page">
                        <MDXContent>{children}</MDXContent>
                </article>
        )
}

export default DocItemLayout
