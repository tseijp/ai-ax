import type { Col, Snap } from './types.ts';
export declare const heldAt: ({ open, page }: Pick<Snap, 'open' | 'page'>, like: Record<string, any>) => import("@ai-ax/client-db").Event | undefined;
export declare const widthsOf: (snap: Pick<Snap, 'cols' | 'drag' | 'open' | 'page'>) => number[];
export declare const leftsOf: (widths: number[]) => number[];
export declare const spanOf: (snap: Pick<Snap, 'cols' | 'drag' | 'open' | 'page'>, left: number, wide: number) => number[];
export declare const namesOf: (cols: Col[], indexes: number[]) => string[];
export declare const textAt: (snap: Pick<Snap, 'head' | 'rows' | 'open' | 'page'>, slot: number, name: string) => string;
