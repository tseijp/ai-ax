import Link from '@docusaurus/Link'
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
                                        <h1>このページは見つかりませんでした</h1>
                                        <p>移動したか、アドレスがまちがっている可能性があります。最初のページから探してみてください。</p>
                                        <div className="ax-go">
                                                <Link className="ax-pill" to="/">
                                                        最初のページへ戻る
                                                </Link>
                                        </div>
                                </Hero>
                        </article>
                </Window>
        )
}

export default NotFoundContent
