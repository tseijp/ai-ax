import { compile } from '@ai-ax/client-db-compiler';
import type { Event, Input } from '@ai-ax/client-db-share';
export declare const createGrid: (input: Input) => {
    types: string[];
    compile: typeof compile;
    dispatch: (event: Event) => boolean;
    Grid: (look: Record<string, string>) => import("react").FunctionComponentElement<import("@ai-ax/client-db-executer-dom").ViewProps>;
    explain: (bytes: Uint8Array) => any[][];
    execute: (bytes: Uint8Array) => number;
    snap: () => import("@ai-ax/client-db-share").Snap;
    subscribe: (listener: () => void) => () => undefined;
    idle: () => Promise<any>;
    sent: () => object[];
    debug: (isOn: boolean) => undefined;
    trace: () => any[][];
};
export { BATCH, GUTTER, OPS, PAPER, ROWS, SQUARE, WIDE } from '@ai-ax/client-db-share';
export type { Event, Input, Snap, State } from '@ai-ax/client-db-share';
