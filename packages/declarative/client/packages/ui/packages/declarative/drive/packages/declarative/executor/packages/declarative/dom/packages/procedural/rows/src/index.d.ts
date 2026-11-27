import type { Node } from '@ai-ax/client-ui-drive-share';
type Snap = Record<string, any>;
export declare const treeRows: (snap: Snap, now: number, root?: string, depth?: number) => Node[];
export declare const kindRows: (snap: Snap, now: number, kind: string) => Node[];
export declare const listRows: (snap: Snap, now: number) => Node[];
export declare const suggestRows: (snap: Snap, now: number) => Node[];
export declare const optionsOf: (snap: Snap, chip: string) => string[];
export declare const crumbsOf: ({ mode, folder, picked }: Snap, trash: string) => any;
export declare const usageOf: ({ used, total }?: {
    total?: number | undefined;
    used?: number | undefined;
}) => {
    percent: number;
    used: string;
    total: string;
};
export {};
