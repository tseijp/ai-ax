import type { Op } from '@ai-ax/server-db-share';
export declare const toKey: (...address: (string | number)[]) => string;
export declare const toCell: (text: string | null, marks: any[][]) => string;
export declare const toStyle: (value: string | null) => string;
export declare const toOp: (key: string, value: string) => Op;
