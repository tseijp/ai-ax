export type Exec = (cmd: string, arg?: any) => boolean
let current: Exec | null = null
export const attach = (exec: Exec) => (current = exec)
export const detach = (exec: Exec) => {
        if (current === exec) current = null
}
export const live = (): Exec | null => current
