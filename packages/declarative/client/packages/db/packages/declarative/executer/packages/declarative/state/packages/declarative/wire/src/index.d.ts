import type { Input } from '@ai-ax/client-db-share';
export declare const createWire: (send: Input['send']) => {
    send(op: object): Promise<any>;
    idle: () => Promise<any>;
    sent: () => object[];
};
