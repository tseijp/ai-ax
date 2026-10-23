export const uid = (head: string) => head + crypto.randomUUID().slice(0, 6)
