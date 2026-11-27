import { compile } from '@ai-ax/client-db-compiler';
import { Cells, Editor, Heads, Letters, Menu, Numbers, Select, Text } from '@ai-ax/client-db-executor';
import type { ReactNode } from 'react';
import type { Event, Input } from '@ai-ax/client-db-share';
export declare const Sheet: {
    Letters: typeof Letters;
    Numbers: typeof Numbers;
    Heads: typeof Heads;
    Cells: typeof Cells;
    Select: typeof Select;
    Editor: typeof Editor;
    Menu: typeof Menu;
    Text: typeof Text;
};
export declare const createGrid: (input: Input) => {
    types: string[];
    compile: typeof compile;
    dispatch: (event: Event) => boolean;
    Grid: (props: {
        className?: string;
        paper?: string;
        children?: ReactNode;
    }) => import("react").FunctionComponentElement<import("@ai-ax/client-db-executor-dom").ViewProps>;
    explain: (bytes: Uint8Array) => any[][];
    execute: (bytes: Uint8Array) => number;
    snap: () => import("@ai-ax/client-db-share").Snap;
    subscribe: (listener: () => void) => () => undefined;
    idle: () => Promise<any>;
    sent: () => object[];
    debug: (isOn: boolean) => undefined;
    trace: () => any[][];
};
export { useGrid } from '@ai-ax/client-db-executor';
export { BATCH, BUFFER, FIT, GUTTER, HIDDEN, OPS, PAPER, ROWS, SPARE, SQUARE, WIDE } from '@ai-ax/client-db-share';
export type { Field, Spot } from '@ai-ax/client-db-executor';
export type { Col, Event, Input, Look, Menu as MenuState, Snap, State } from '@ai-ax/client-db-share';
