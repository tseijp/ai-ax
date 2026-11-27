export { envOf } from './env.ts';
export interface Input {
    make: (ctx: any) => any;
    name: string;
    within: (job: () => any) => any;
}
export declare const install: () => void;
export declare const createHost: ({ make, name, within }: Input) => {
    instance: () => any;
    sleep: () => void;
    start: () => Promise<Response>;
    idle: () => Promise<void>;
    request: (request: Request) => Promise<Response>;
    message: (socket: any, data: any) => Promise<any>;
    close: (socket: any, code?: number) => Promise<any>;
    sockets: () => any[];
};
