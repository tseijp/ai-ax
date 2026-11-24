export const inputOf = (input: any): Record<string, any> => (input && typeof input === 'object' && !Array.isArray(input) ? input : {})
