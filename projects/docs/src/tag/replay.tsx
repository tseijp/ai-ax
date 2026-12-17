import { Children, isValidElement } from 'react'
import useBaseUrl from '@docusaurus/useBaseUrl'

export const Say = ({ children }: any) => <p className="ax-say">{children}</p>

export const Reply = ({ children }: any) => <p className="ax-reply">{children}</p>

export const Replay = ({ shot, alt, children }: any) => {
        const full = useBaseUrl('/shot/' + shot + '.png')
        const part = useBaseUrl('/shot/' + shot + '.part.png')
        const lines = Children.toArray(children).filter(isValidElement)
        return (
                <section className="ax-replay" style={{ '--ax-lines': lines.length } as any}>
                        <div className="ax-stage" {...{ drawable: '', 'data-pin': '' }}>
                                <figure className="ax-shot" data-shot="">
                                        <img src={part} alt="" width={1280} height={800} />
                                        <img className="ax-full" src={full} alt={alt} width={1280} height={800} {...{ drawable: '', 'data-scrub': '' }} />
                                </figure>
                                <ol className="ax-talk">
                                        {lines.map((line, i) => (
                                                <li key={i} data-line="">
                                                        {line}
                                                </li>
                                        ))}
                                </ol>
                        </div>
                </section>
        )
}
