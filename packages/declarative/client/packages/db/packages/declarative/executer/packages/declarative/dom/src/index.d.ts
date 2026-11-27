import type { ReactNode } from 'react';
import type { Dispatch, Snap } from '@ai-ax/client-db-share';
export { Cells, Editor, Heads, Select, Text, useGrid } from './cell.tsx';
export type { Field, Spot } from './cell.tsx';
export interface ViewProps {
    snap: Snap;
    dispatch: Dispatch;
    className?: string;
    paper?: string;
    children?: ReactNode;
}
type Props = Record<string, any>;
export declare const View: ({ snap, dispatch, className, paper, children }: ViewProps) => import("react").JSX.Element;
export declare const Letters: ({ className }: Props) => import("react").JSX.Element;
export declare const Numbers: ({ className }: Props) => import("react").JSX.Element;
export declare const Menu: ({ kind, className, children }: Props) => import("react").JSX.Element | null;
