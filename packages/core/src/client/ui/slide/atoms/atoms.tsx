import { Icon } from '../../utils/atoms'
import { imageFill } from '../utils/icons'
const Ph = ({ className = '' }: any) => (
        <span className={'flex items-center justify-center border border-[#dadada] bg-white text-[#5e5e5e] ' + className}>
                <Icon name={imageFill} size={11} />
        </span>
)
const Ln = ({ className = 'w-full' }: any) => <span className={'block h-[3px] rounded bg-[#dadada] ' + className} />
const Lines = ({ n, cls = '' }: { n: number; cls?: string }) => (
        <span className={'flex flex-col gap-[4px] ' + cls}>
                {Array.from({ length: n }, (_, i) => (
                        <Ln key={i} className={i === n - 1 && n > 1 ? 'w-4/5' : 'w-full'} />
                ))}
        </span>
)
export const Shape = ({ variant }: any) => {
        if (variant === 'img-text')
                return (
                        <span className="flex w-full items-center gap-2">
                                <Ph className="h-9 w-12" />
                                <Lines n={3} cls="flex-1" />
                        </span>
                )
        if (variant === 'imgs-text')
                return (
                        <span className="grid w-full grid-cols-2 gap-x-2 gap-y-[5px]">
                                <Ph className="h-7" />
                                <Ph className="h-7" />
                                <Lines n={2} />
                                <Lines n={2} />
                        </span>
                )
        if (variant === 'side-large')
                return (
                        <span className="flex w-full items-center gap-2">
                                <span className="flex w-8 flex-col gap-2">
                                        <Ph className="h-6" />
                                        <Ph className="h-6" />
                                </span>
                                <Ph className="h-[52px] flex-1" />
                        </span>
                )
        if (variant === 'cols3')
                return (
                        <span className="grid w-full grid-cols-3 gap-x-2 gap-y-[5px]">
                                {[0, 1, 2].map((i) => (
                                        <Ph key={i} className="h-6" />
                                ))}
                                {[0, 1, 2].map((i) => (
                                        <Lines key={i} n={2} />
                                ))}
                        </span>
                )
        if (variant === 'pairs')
                return (
                        <span className="grid w-full grid-cols-2 gap-2">
                                {[0, 1].map((i) => (
                                        <span key={i} className="flex items-center gap-1">
                                                <Ph className="h-6 w-7" />
                                                <Lines n={2} cls="flex-1" />
                                        </span>
                                ))}
                        </span>
                )
        return (
                <span className="grid w-full grid-cols-4 gap-x-1 gap-y-[5px]">
                        {[0, 1, 2, 3].map((i) => (
                                <Ph key={i} className="h-6" />
                        ))}
                        {[0, 1, 2, 3].map((i) => (
                                <Ln key={i} />
                        ))}
                </span>
        )
}
export const sectionBg = (s: { bg?: string; style: string }, swatch: string) => {
        if (s.bg) return { backgroundImage: `url(${s.bg})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        if (s.style === 'スタイル 2') return { background: '#f2f2f2' }
        if (s.style === 'スタイル 3') return { background: swatch, color: '#ffffff' }
        return {}
}
