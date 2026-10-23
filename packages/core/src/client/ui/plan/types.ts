export interface PlanEvent {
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
        events: () => PlanEvent[]
        onCell?: (day: string, hour: number) => void
        onDay?: (day: string) => void
        onEvent?: (e: PlanEvent) => void
        onMove?: (e: PlanEvent, day: string, start: number) => void
}
export interface PlanState {
        view: string
        date: string
}
