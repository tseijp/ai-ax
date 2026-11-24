export const urlOf = (id: string) => `/${id.split('/').map(encodeURIComponent).join('/')}`
