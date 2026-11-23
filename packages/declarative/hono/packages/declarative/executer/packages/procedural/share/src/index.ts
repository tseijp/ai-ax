export const isDone = (value: any) => value !== undefined && value !== null

export const toTrace = (addr: number, name: string, operands: any[], isEnd: boolean) => [addr, name, ...operands, Number(isEnd)]
