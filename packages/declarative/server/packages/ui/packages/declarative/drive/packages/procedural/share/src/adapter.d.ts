import type { Files } from './index.ts';
interface Held {
    body: any;
    size: number;
    date: string;
    kind?: string;
    site?: string;
    type?: string;
}
export declare const r2Files: (bucket: any, root: string) => Files;
export declare const memFiles: (seed?: Record<string, Held>) => Files & {
    dump(): Record<string, Held>;
};
export {};
