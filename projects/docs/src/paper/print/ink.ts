const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))

export const absorb = (hex: number) => [16, 8, 0].map((shift) => 1 - decode(((hex >> shift) & 255) / 255))
