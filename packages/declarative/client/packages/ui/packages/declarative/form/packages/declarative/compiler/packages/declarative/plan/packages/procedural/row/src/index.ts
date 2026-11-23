export const rowOf = (names: string[], draft: Record<string, string> = {}) => names.map((name) => (draft[name] === undefined || draft[name] === '' ? null : draft[name]))

export const lacksOf = (required: string[], draft: Record<string, string> = {}) => required.filter((name) => !draft[name])
