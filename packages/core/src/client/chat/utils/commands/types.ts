export interface Command {
        name: string
        desc: string
        label?: string
        run: () => any
}
export interface Habit {
        name: string
        part: number
        after: string
        count: number
}
export interface CommandConfig {
        store: { list: () => Promise<Habit[]>; save: (habit: { name: string; part: number; after: string }) => any }
        deck: Command[]
        greet: { greet: string; title: string; desc: string }
        starters: () => string[]
        pinned: () => string[]
        hinted: (msgs: any[]) => string[]
}
