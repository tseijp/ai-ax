import type { Input } from '@ai-ax/client-db-share';
export { Cells, Editor, Heads, Letters, Menu, Numbers, Select, Text, View, useGrid } from '@ai-ax/client-db-executer-dom';
export type { Field, Spot } from '@ai-ax/client-db-executer-dom';
export declare const createExecuter: (input: Input) => {
    run(bytes: Uint8Array): number;
    snap: () => import("@ai-ax/client-db-share").Snap;
    subscribe: (listener: () => void) => () => undefined;
    idle: () => Promise<any>;
    sent: () => object[];
    debug: (isOn: boolean) => undefined;
    trace: () => any[][];
};
