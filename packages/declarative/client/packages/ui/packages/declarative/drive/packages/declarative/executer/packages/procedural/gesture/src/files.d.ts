export interface Dropped {
    path: string;
    file: File | null;
}
export declare const isFileDrag: (e: DragEvent) => boolean;
export declare const walk: (transfer: DataTransfer | null) => Promise<Dropped[]>;
export declare const send: (items: Dropped[], dir: string, isEnter: boolean) => Promise<undefined>;
export declare const pick: ({ dir, isTree, isEnter }: {
    dir: string;
    isTree: boolean;
    isEnter: boolean;
}) => Promise<number>;
export declare const save: (pairs: [id: string, name: string][]) => Promise<number>;
