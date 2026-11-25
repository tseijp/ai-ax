import type { CSSProperties } from 'react';
import type { Dispatch, Edit } from '@ai-ax/client-db-share';
export interface Look {
    label: string;
    head: string;
    cell: string;
    select: string;
    editor: string;
    handle: string;
    mark: string;
    asset: string;
}
interface Spot {
    slot: number;
    index: number;
    box: CSSProperties;
    look: Look;
    dispatch: Dispatch;
}
export declare const Head: ({ name, width, kind, slot, index, box, look, dispatch }: Spot & {
    name: string;
    width: number;
    kind: string;
}) => import("react").JSX.Element;
export declare const Cell: ({ text, marks, fill, kind, slot, index, box, look, dispatch }: Spot & {
    text: string;
    marks?: any[][];
    fill?: string;
    kind: string;
}) => import("react").JSX.Element;
export declare const Editor: ({ edit, box, look, dispatch }: {
    edit: Edit;
    box: CSSProperties;
    look: Look;
    dispatch: Dispatch;
}) => import("react").JSX.Element;
export {};
