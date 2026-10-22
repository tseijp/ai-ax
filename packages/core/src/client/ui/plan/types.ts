export interface Event {
        id: string
        name: string
        date: string
        end?: string
        start: number
        length: number
        allday?: boolean
        color?: string
        repeat?: string
        trashed?: boolean
        page?: string
}
export interface PlanInput {
        events: () => Event[]
        onCell?: (day: string, hour: number) => void
        onDay?: (day: string) => void
        onEvent?: (e: Event) => void
        onMove?: (e: Event, day: string, start: number) => void
}
export interface PlanState {
        view: string
        date: string
}
