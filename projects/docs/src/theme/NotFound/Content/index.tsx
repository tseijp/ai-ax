import Link from '@docusaurus/Link'
import Translate from '@docusaurus/Translate'
import { useLayoutEffect } from 'react'
import { press } from '../../../press'
import { Hero } from '../../../tag/hero'
import { Window } from '../../../tag/window'

const NotFoundContent = () => {
        useLayoutEffect(() => press.reset(), [])
        return (
                <Window isWide>
                        <article className="ax-page">
                                <Hero>
                                        <h1>
                                                <Translate id="ax.lost.title">This page could not be found</Translate>
                                        </h1>
                                        <p>
                                                <Translate id="ax.lost.text">It may have moved, or the address may be wrong. Try looking for it from the first page.</Translate>
                                        </p>
                                        <div className="ax-go">
                                                <Link className="ax-pill" to="/">
                                                        <Translate id="ax.lost.home">Back to the first page</Translate>
                                                </Link>
                                        </div>
                                </Hero>
                        </article>
                </Window>
        )
}

export default NotFoundContent
