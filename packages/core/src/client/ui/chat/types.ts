import type { Atom } from '../../../react'
export interface ChatTool {
        icon?: string
        label: string
}
export interface ChatMsg {
        role: 'agent' | 'user'
        text: string
        tools?: ChatTool[]
}
export interface ChatPrompt {
        icon?: string
        color?: string
        label: string
        prompt?: string
}
export interface ChatHello {
        greet: string
        title: string
        desc: string
        prompts: ChatPrompt[]
}
export interface ChatMenu {
        atom: Atom<string>
        flip: (id: string) => (e: any) => void
        close: () => void
}
export interface ChatCommand {
        name: string
        desc: string
        label?: string
        run: () => any
}
export interface ChatStreamTool {
        server: string
        name: string
}
export interface ChatStreamItem {
        text: string
        tools: ChatStreamTool[]
        error?: boolean
}
export interface ChatStreamSend {
        prompt: string
        path?: string
        model?: string
        messages?: any[]
        headers?: Record<string, string>
}
export interface ChatStreamUpdate {
        items: ChatStreamItem[]
        delta: string
        raw: string
}
export interface ChatStream {
        parse: (raw: string) => ChatStreamItem[]
        send: (input: ChatStreamSend, update?: (u: ChatStreamUpdate) => void) => Promise<ChatStreamItem[]>
}
export interface ChatConfig {
        send: (input: { prompt: string }) => Promise<string>
        stream: ChatStream
        icon: string
        path: string
        headers: Record<string, string>
        hello: () => ChatHello
        menu: ChatMenu
        commands: () => ChatCommand[]
        hints: (msgs: ChatMsg[]) => ChatCommand[]
}
