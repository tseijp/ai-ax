import type { ReactNode } from 'react';
import type { Dispatch, Snap } from '@ai-ax/client-db-share';
export interface Field {
    name: string;
    label: string;
    width: number;
    kind: string;
    index: number;
}
export interface Spot extends Field {
    row: number;
    slot: number;
    text: string;
    marks: any[][];
    fill: string;
    isPicked: boolean;
}
type Props = Record<string, any>;
export declare const Scope: import("react").Context<{
    snap: Snap;
    dispatch: Dispatch;
}>;
export declare const useGrid: () => {
    snap: Snap;
    dispatch: Dispatch;
};
export declare const Heads: ({ className, handle, children }: Props & {
    children?: (field: Field) => ReactNode;
}) => import("react").JSX.Element;
export declare const Text: ({ text, marks, className }: {
    text: string;
    marks: any[][];
    className?: string;
}) => import("react").JSX.Element;
export declare const Cells: ({ className, mark, children }: Props & {
    children?: (spot: Spot) => ReactNode;
}) => import("react").JSX.Element;
export declare const Select: ({ className }: Props) => import("react").JSX.Element | null;
export declare const Editor: ({ className }: Props) => import("react").JSX.Element | null;
export {};
