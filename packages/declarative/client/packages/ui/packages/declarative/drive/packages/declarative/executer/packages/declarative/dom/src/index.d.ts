import { usageOf } from '@ai-ax/client-ui-drive-executer-dom-rows';
import type { ReactNode } from 'react';
import type { Node } from '@ai-ax/client-ui-drive-share';
import { Row } from './row.tsx';
export { Main, Preview } from './main.tsx';
type Props = Record<string, any>;
declare const _Layout: ({ children, onClick, ...rest }: Props) => import("react").JSX.Element;
declare const _Scrim: (props: Props) => import("react").JSX.Element | null;
declare const _Left: ({ children, ...rest }: Props) => import("react").JSX.Element;
declare const _Usage: ({ children }: {
    children: (usage: ReturnType<typeof usageOf>) => ReactNode;
}) => import("react").JSX.Element;
declare const _Tree: ({ root, kind, children }: {
    root?: string;
    kind?: string;
    children: (node: Node) => ReactNode;
}) => import("react").JSX.Element;
export declare const Layout: typeof _Layout & {
    Scrim: typeof _Scrim;
};
export declare const Left: typeof _Left & {
    Head: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Main: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Foot: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Abs: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Usage: typeof _Usage;
};
export declare const Tree: typeof _Tree & {
    Item: typeof Row;
    Left: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Right: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
};
