import { useEffect, useRef } from 'react'
import { useAtomValue } from '../utils/react'
import { Drop, Icon } from '../utils/atoms'
import { attachFileAdd, closeIcon, dragIndicator, graphicEq, keyboardArrowDown, micIcon, moreHoriz, searchIcon, sendIcon, stopCircle, supportAgent } from './icons'
import { labels, models } from './const'
import { check } from './icons'
import { config } from './utils/config'
import { useRows } from './utils/rows'
import { markdown } from './utils/markdown'
import { chatListenAtom, toggleListen } from './utils/voice/listen'
import { chatDrag, chatHeight, chatLeft, chatTop, useChatFit } from './utils/place'
import { candsOf, chatListAtom, chatPickAtom, runCommand } from './utils/command'
import { chatBusyAtom, chatDraftAtom, chatMessagesAtom, chatModelAtom, chatOpenAtom, chatPosAtom, chatVoiceAtom } from './atoms'
import { closeChat, editChat, enterChat, helloChat, pickModel, submitChat, toggleChat, toggleVoice } from './utils/clicks'
import type { ChatMsg, ChatTool } from './types'
const Head = () => (
        <div className="flex shrink-0 items-start justify-between px-2">
                <Icon name={supportAgent} size={50} className="text-mute" />
                <div className="flex items-center gap-2">
                        <button ref={chatDrag.ref as any} className="flex h-7 w-7 cursor-grab touch-none select-none items-center justify-center rounded-full text-mute hover:bg-band hover:text-ink active:cursor-grabbing">
                                <Icon name={dragIndicator} size={20} />
                        </button>
                        <button onClick={closeChat} className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band hover:text-ink">
                                <Icon name={closeIcon} size={20} />
                        </button>
                </div>
        </div>
)
const Hello = () => {
        const hello = config.hello()
        return (
                <div className="flex h-full flex-col items-center justify-center px-3 text-center">
                        <Icon name={supportAgent} size={56} className="mb-5 text-mute" />
                        <p className="text-mute">{hello.greet}</p>
                        <p className="mt-1 font-bold leading-[26px]">{hello.title}</p>
                        <p className="mt-3 text-mute">{hello.desc}</p>
                        <div className="-mx-6 mt-6 flex flex-wrap justify-center gap-1.5">
                                {hello.prompts.map((p) => (
                                        <button key={p.label} onClick={helloChat(p.prompt ?? p.label)} className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border border-edge bg-white px-2.5 py-1 text-[12px] leading-[16px] hover:bg-pale">
                                                {p.icon && <Icon name={p.icon} size={14} color={p.color} />}
                                                {p.label}
                                        </button>
                                ))}
                        </div>
                </div>
        )
}
const Chip = ({ t }: { t: ChatTool }) => (
        <div className="-mt-4 ml-3 flex max-w-full items-center rounded-lg border border-edge bg-band p-2">
                {t.icon && <Icon name={t.icon} size={16} />}
                <span className="mx-2 truncate text-[12px]">{t.label}</span>
                <button className="hidden ml-1 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-line">
                        <Icon name={moreHoriz} size={16} />
                </button>
        </div>
)
const Agent = ({ m }: { m: ChatMsg }) => (
        <div className={`mr-7 flex flex-col items-start ${m.tools?.length ? 'mb-6' : ''}`}>
                <div className={`chat-md w-full rounded-xl border border-edge bg-white p-3 ${m.tools?.length ? 'pb-5' : ''}`} dangerouslySetInnerHTML={{ __html: markdown.render(m.text) }} />
                {m.tools?.map((t, i) => (
                        <Chip key={i} t={t} />
                ))}
        </div>
)
const User = ({ m }: { m: ChatMsg }) => <div className="ml-7 min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-2xl border border-edge bg-band p-3">{m.text}</div>
const Typing = () => (
        <div className="flex w-fit items-center rounded-lg border border-edge bg-white px-2 py-1 text-mute">
                <Icon name={moreHoriz} size={20} className="animate-pulse" />
        </div>
)
const Msgs = () => {
        const msgs = useAtomValue(chatMessagesAtom)
        const busy = useAtomValue(chatBusyAtom)
        const ref = useRef<HTMLDivElement>(null)
        useEffect(() => void ref.current?.scrollTo(0, 9e9), [msgs])
        return (
                <div className="min-h-0 flex-1 overflow-hidden">
                        <div ref={ref} className="flex h-full flex-col gap-5 overflow-y-auto px-2 pb-4 pt-10 text-[14px] leading-[22px]">
                                {msgs.length === 0 && <Hello />}
                                {msgs.map((m, i) => (m.role === 'user' ? <User key={i} m={m} /> : <Agent key={i} m={m} />))}
                                {busy && msgs[msgs.length - 1]?.role === 'user' && <Typing />}
                        </div>
                </div>
        )
}
const Talk = () => {
        const draft = useAtomValue(chatDraftAtom)
        const listening = useAtomValue(chatListenAtom)
        if (listening)
                return (
                        <button onClick={toggleListen} className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center text-[#EA4335]">
                                <Icon name={stopCircle} size={20} />
                        </button>
                )
        if (draft.trim() !== '')
                return (
                        <button onClick={submitChat} className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center text-ink hover:text-[#4185F4]">
                                <Icon name={sendIcon} size={20} />
                        </button>
                )
        return (
                <button onClick={toggleListen} className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center text-mute hover:text-ink">
                        <Icon name={micIcon} size={20} />
                </button>
        )
}
const Palette = () => {
        const draft = useAtomValue(chatDraftAtom)
        const list = useAtomValue(chatListAtom)
        const pick = useAtomValue(chatPickAtom)
        const cands = candsOf(draft, list)
        if (cands.length === 0) return null
        return (
                <div className="absolute inset-x-0 bottom-full z-10 mb-2 max-h-56 overflow-y-auto rounded-xl border border-edge bg-white py-1 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
                        {cands.map((c, i) => (
                                <button key={`${c.name}-${i}`} onClick={() => void runCommand(c)} className={`flex w-full cursor-pointer items-center gap-3 px-3 py-1.5 text-left text-[12px] leading-[16px] ${i === pick % cands.length ? 'bg-band' : 'hover:bg-pale'}`}>
                                        <span className="shrink-0 font-bold">{list ? (c.label ?? c.name) : `/${c.name}`}</span>
                                        <span className="min-w-0 flex-1 truncate text-right text-mute">{c.desc}</span>
                                </button>
                        ))}
                </div>
        )
}
const Hints = () => {
        const msgs = useAtomValue(chatMessagesAtom)
        const busy = useAtomValue(chatBusyAtom)
        const cands = busy ? [] : config.hints(msgs)
        if (cands.length === 0) return null
        return (
                <div className="flex shrink-0 flex-wrap justify-end gap-1.5 pb-2">
                        {cands.map((c) => (
                                <button key={c.name} onClick={() => void runCommand(c)} className="cursor-pointer rounded-full border border-edge bg-white px-2.5 py-1 text-[12px] leading-[16px] hover:bg-pale">
                                        {c.label ?? c.name}
                                </button>
                        ))}
                </div>
        )
}
const Input = () => {
        const draft = useAtomValue(chatDraftAtom)
        const model = useAtomValue(chatModelAtom)
        const voice = useAtomValue(chatVoiceAtom)
        const menu = config.menu.useOpen()
        const area = useRows(draft)
        const picked = models.find((m) => m.id === model) ?? models[0]
        return (
                <div className="relative shrink-0 rounded-xl border border-edge">
                        <Palette />
                        <label className="flex items-start gap-2 px-3 pb-7 pt-3">
                                <Icon name={searchIcon} size={20} className="text-mute" />
                                <textarea ref={area} rows={1} value={draft} onChange={editChat} onKeyDown={enterChat} placeholder={labels.ask} className="min-w-0 flex-1 resize-none overflow-y-auto bg-transparent text-[14px] leading-[20px] outline-none placeholder:text-mute" />
                                <Talk />
                        </label>
                        <div className="flex h-9 items-center border-t border-line px-3 text-[12px]">
                                <span className="relative flex">
                                        <button onClick={config.menu.flip('chat-model')} className="flex cursor-pointer items-center gap-1">
                                                {labels.brand} {picked.label}
                                                <Icon name={keyboardArrowDown} size={16} className="text-mute" />
                                        </button>
                                        {menu === 'chat-model' && <Drop align="left" cls="w-64" items={models} value={model} pick={pickModel} check={check} />}
                                </span>
                                <div className="ml-auto flex items-center gap-3">
                                        <button onClick={toggleVoice} className={`flex cursor-pointer items-center gap-1 ${voice ? 'text-[#4185F4]' : ''}`}>
                                                <Icon name={graphicEq} size={18} />
                                                {labels.voice}
                                        </button>
                                        <button className="flex cursor-pointer items-center gap-1">
                                                <Icon name={attachFileAdd} size={18} />
                                                {labels.file}
                                        </button>
                                </div>
                        </div>
                </div>
        )
}
export const AiChatButton = () => (
        <button onClick={toggleChat} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-mute hover:bg-band hover:text-ink">
                <Icon name={supportAgent} size={26} />
        </button>
)
const Modal = () => {
        useChatFit()
        const [x, y] = useAtomValue(chatPosAtom)
        return (
                <div className="fixed z-50 flex w-[376px] max-w-[calc(100vw-24px)] flex-col rounded-2xl border border-line bg-white p-3 text-ink shadow-[0_8px_24px_rgba(0,0,0,0.12)]" style={{ left: chatLeft(x), top: chatTop(y), height: chatHeight(y) }}>
                        <Head />
                        <Msgs />
                        <Hints />
                        <Input />
                </div>
        )
}
export const AiChat = () => {
        const open = useAtomValue(chatOpenAtom)
        if (!open) return null
        return <Modal />
}
