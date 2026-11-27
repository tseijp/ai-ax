type Run = (op: any) => Promise<any>;
type Hash = (value: any) => string;
export declare const tables: (run: Run, hash: Hash) => Promise<Record<string, any>>;
export declare const checked: (run: Run) => Promise<string>;
export declare const databaseOf: (test: (given: any) => any, product: any, given?: any) => {
    world: any;
    sim: (options?: {
        title?: string;
        from?: string;
    }) => any;
};
export {};
