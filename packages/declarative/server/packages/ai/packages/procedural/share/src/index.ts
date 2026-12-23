export interface Op {
        type: string
        [key: string]: any
}

export interface Devices {
        key: string
        api?: string
        mint?: (path: string) => Promise<string>
        read?: (path: string) => Promise<string | null>
        write?: (text: string) => void
        loader?: any
        host?: any
}
