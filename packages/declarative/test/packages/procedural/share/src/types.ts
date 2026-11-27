export type { Cost, Kind, Policy, Region, World } from './world.ts'

export type Json = number | string | boolean | null | Json[] | { [key: string]: Json }

export type Step = [kind: string, ...args: any[]]

export type Ask = [kind: string, ...args: any[]]

export interface Outcome {
        ok: any
        error: string
}

export interface Form {
        name: string
        fields: Record<string, string>
        words: string[]
        state?: string
        tries?: number
}

export interface Listing {
        keys: string[]
        bytes: number
        top: number
        shape: string[]
}

export interface Facts {
        now: number
        alive: Record<string, string>
        kinds: Record<string, string>
        memo: Record<string, any>
        pools: Record<string, Record<string, any[]>>
        stores: Record<string, Listing>
        held: string
}

export interface Tally {
        get: number
        head: number
        put: number
        list: number
        delete: number
        calls: number
        bytes: number
        wrote: number
        fail: number
        after: number
        repeat: number
        faults: string[]
        keys: string[]
        reads: string[]
}

export interface Fail {
        axis: string
        note: string
        known: string
        at: number
        seen: string
        step?: Step
}

export interface Count {
        pass: number
        fail: number
        known: number
}

export interface Report {
        title: string
        steps: number
        axes: Record<string, Count>
        fails: Fail[]
        regions: Record<string, number>
        marks: Record<string, number>
        cost: Record<string, number>
        store: Record<string, number>
        notes: string[]
}

export interface Out {
        ask: Ask | null
        ret: any
        then: Step[]
}

export interface Statement {
        params: string[]
        code: Uint8Array
}
