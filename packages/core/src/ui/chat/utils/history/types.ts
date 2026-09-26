export interface HistoryTalk {
        prompt: string
        reply: string
        tools: string[]
}
export interface HistoryStore {
        list: () => Promise<any[]>
        load: (chatId: string) => Promise<{ talks: any[]; tools: any[] }>
        save: (chatId: string, body: any) => any
}
export interface HistoryConfig {
        store: HistoryStore
        show: (talks: HistoryTalk[]) => void
}
