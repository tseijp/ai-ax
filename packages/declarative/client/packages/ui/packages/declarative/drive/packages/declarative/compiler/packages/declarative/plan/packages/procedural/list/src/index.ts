export const toggled = (list: string[] = [], id: string) => (list.includes(id) ? list.filter((found) => found !== id) : [...list, id])
