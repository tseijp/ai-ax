import { Icon } from '../../../share/atoms/icon'
import { icons } from '../icons'
import { pageTitles, settingRows, shortcutRows } from '../const'
import type { ReactNode } from 'react'
export interface SettingsProps {
        value: Record<string, boolean>
        flip: (id: string) => void
}
const Box = ({ title, children }: { title: string; children: ReactNode }) => (
        <div className="flex flex-1 flex-col gap-4 px-4 pb-10 pt-6 md:pl-7 md:pr-9">
                <h2 className="font-bold">{title}</h2>
                {children}
        </div>
)
export const SettingsPage = ({ value, flip }: SettingsProps) => (
        <Box title={pageTitles.settings}>
                {settingRows.map((row) => (
                        <button key={row.id} onClick={() => flip(row.id)} className="flex h-11 w-full max-w-xl cursor-pointer items-center justify-between rounded-xl border border-edge px-4 hover:bg-pale">
                                <span>{row.label}</span>
                                <span className={`flex h-[18px] w-[18px] items-center justify-center rounded-md border ${value[row.id] ? 'border-ink bg-ink text-white' : 'border-edge bg-white'}`}>{value[row.id] && <Icon name={icons.check} size={14} />}</span>
                        </button>
                ))}
        </Box>
)
export const HelpPage = ({ lines }: { lines: string[] }) => (
        <Box title={pageTitles.help}>
                {lines.map((line) => (
                        <p key={line} className="max-w-2xl leading-7 text-mute">
                                {line}
                        </p>
                ))}
        </Box>
)
export const ShortcutsPage = () => (
        <Box title={pageTitles.shortcuts}>
                {shortcutRows.map((row) => (
                        <div key={row.keys} className="flex h-11 max-w-xl items-center justify-between border-b border-line">
                                <span className="text-mute">{row.label}</span>
                                <span className="rounded-md bg-band px-2 py-1 text-[12px]">{row.keys}</span>
                        </div>
                ))}
        </Box>
)
export const Pages = ({ mode, lines, value, flip }: { mode: string; lines: string[] } & SettingsProps) => {
        if (mode === 'settings') return <SettingsPage value={value} flip={flip} />
        if (mode === 'help') return <HelpPage lines={lines} />
        if (mode === 'shortcuts') return <ShortcutsPage />
        return null
}
