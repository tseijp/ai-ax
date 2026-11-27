import { compile } from '@ai-ax/client-ui-drive-compiler';
import { execute } from '@ai-ax/client-ui-drive-executer';
import type { Event } from '@ai-ax/client-ui-drive-share';
export declare const drive: {
    types: string[];
    compile: typeof compile;
    execute: typeof execute;
    explain: (bytes: Uint8Array) => any[][];
    dispatch: (event: Event) => any;
};
export { Layout, Left, Main, Preview, Tree } from '@ai-ax/client-ui-drive-executer';
export { PAGES, isDrive, localOf } from '@ai-ax/client-ui-drive-share';
export type { Entry, Event as DriveEvent, Local, Node, Route } from '@ai-ax/client-ui-drive-share';
