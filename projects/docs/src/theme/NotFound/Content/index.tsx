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
                                                <Translate id="ax.lost.title">このページは見つかりませんでした</Translate>
                                        </h1>
                                        <p>
                                                <Translate id="ax.lost.text">移動したか、アドレスがまちがっている可能性があります。最初のページから探してみてください。</Translate>
                                        </p>
                                        <div className="ax-go">
                                                <Link className="ax-pill" to="/">
                                                        <Translate id="ax.lost.home">最初のページへ戻る</Translate>
                                                </Link>
                                        </div>
                                </Hero>
                        </article>
                </Window>
        )
}

export default NotFoundContent
