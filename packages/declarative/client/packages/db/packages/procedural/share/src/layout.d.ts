import type { Col, Snap } from './types.ts';
export declare const widthsOf: ({ cols, drag }: Pick<Snap, 'cols' | 'drag'>) => number[];
export declare const leftsOf: (widths: number[]) => number[];
export declare const spanOf: (snap: Pick<Snap, 'cols' | 'drag'>, left: number, wide: number) => number[];
export declare const namesOf: (cols: Col[], indexes: number[]) => string[];
export declare const textAt: ({ head, rows }: Pick<Snap, 'head' | 'rows'>, slot: number, name: string) => string;
