export interface Placed {
    x: number;
    y: number;
    h: number;
}
export declare const rectOf: (el?: Element | null) => number[] | null;
export declare const sizeOf: (el?: Element | null) => number[] | null;
export declare const place: (anchor: number[] | null, size: number[] | null, view: number[], align: string, point: number[] | null, gap?: number, margin?: number) => Placed | null;
export declare const isSame: (left: Placed | null, right: Placed | null) => boolean;
