export const ask = (label: string, current = ''): string | null => window.prompt(label, current)
export const confirm = (label: string): boolean => window.confirm(label)
export const notice = (text: string): void => window.alert(text)
export const asking = (label: string, current: string, run: (value: string) => void) => {
        const v = ask(label, current)
        if (v !== null) run(v)
}
