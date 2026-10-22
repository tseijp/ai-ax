export const ask = (label: string, current = ''): string | null => window.prompt(label, current)
export const confirm = (label: string): boolean => window.confirm(label)
export const notice = (text: string): void => window.alert(text)
