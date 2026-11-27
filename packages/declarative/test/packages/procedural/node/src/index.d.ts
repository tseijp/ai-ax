import { databaseOf } from './db.ts';
export interface Given {
    ai: any;
    Server: any;
    room?: string;
    clients?: [number, number];
    devices?: Record<string, (op: any, kit: any) => any>;
    remote?: (kit: any) => {
        fetch: (request: Request) => any;
        destroy?: () => any;
    };
    world?: any;
}
export declare const serviceOf: (test: (given: any) => any, given: Given) => {
    world: any;
    sim: (options?: {
        title?: string;
        from?: string;
    }) => any;
};
export { databaseOf };
