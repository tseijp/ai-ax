import { useState } from 'react'

export const LATE = 300

export const useSent = (held: string, send: (next: string) => any): [shown: string, put: (next: string) => void] => {
        const [sent, setSent] = useState<string[]>([])
        const put = (next: string) => {
                const done = () => setTimeout(() => setSent((all) => all.slice(1)), LATE)
                setSent((all) => [...all, next])
                Promise.resolve(send(next)).then(done, done)
        }
        return [sent.at(-1) ?? held, put]
}
