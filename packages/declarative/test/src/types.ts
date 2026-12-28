export interface Kit {
        name: string
        bucket: any
        now: () => number
        hash: (value: any) => string
        pause: (ms: number) => Promise<void>
}

export interface Given {
        ai: any
        Server: any
        room?: string
        machines?: Record<string, (op: any, kit: Kit) => any>
        guest?: (bucket: any) => { read(): Promise<any>; send(body: any): Promise<boolean> }
        remote?: (kit: Kit) => { fetch: (request: Request) => any; destroy?: () => any }
        world?: { known?: Record<string, string>; skip?: string[] }
        to?: string
}
