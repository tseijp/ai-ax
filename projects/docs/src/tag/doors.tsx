import Link from '@docusaurus/Link'
import { useDocById, useDocsSidebar } from '@docusaurus/plugin-content-docs/client'
import useBaseUrl from '@docusaurus/useBaseUrl'

const Door = ({ item }: any) => {
        const doc = useDocById(item.docId)
        const image = useBaseUrl('/shot/' + item.customProps.shot + '.png')
        return (
                <li>
                        <Link className="ax-door" to={item.href}>
                                <img src={image} alt="" width={1280} height={800} />
                                <span className="ax-door-mix">{item.customProps.mix}</span>
                                <strong>{item.label}</strong>
                                <span>{doc?.description}</span>
                        </Link>
                </li>
        )
}

export const Doors = () => {
        const sidebar = useDocsSidebar()
        const items = (sidebar?.items ?? []).filter((item: any) => item.customProps?.shot)
        return (
                <ul className="ax-doors" {...{ drawable: '' }}>
                        {items.map((item: any) => (
                                <Door key={item.docId} item={item} />
                        ))}
                </ul>
        )
}
