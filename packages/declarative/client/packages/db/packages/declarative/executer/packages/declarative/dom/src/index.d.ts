import type { Dispatch, Snap } from '@ai-ax/client-db-share';
import type { Look } from './cell.tsx';
export interface ViewProps extends Partial<Look> {
    snap: Snap;
    dispatch: Dispatch;
    className?: string;
}
export declare const View: ({ snap, dispatch, className, ...rest }: ViewProps) => import("react").JSX.Element;
