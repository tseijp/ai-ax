import { Row } from './row.tsx';
import type { ReactNode } from 'react';
import type { Node } from '@ai-ax/client-ui-drive-share';
type Props = Record<string, any>;
type Each<T> = {
    children: (item: T) => ReactNode;
};
interface Seg {
    text: string;
    path: string;
    isLast: boolean;
}
declare const _Main: ({ children, ...rest }: Props) => import("react").JSX.Element;
declare const _Breadcrumb: ({ trash, item, children, ...rest }: Props & Each<Seg>) => import("react").JSX.Element;
declare const _Pinned: ({ children }: Each<Node>) => import("react").JSX.Element;
declare const _List: ({ children }: Each<Node>) => import("react").JSX.Element;
declare const _Empty: (props: Props) => import("react").JSX.Element | null;
declare const _CheckAll: ({ children, ...rest }: Props) => import("react").JSX.Element;
declare const _Options: ({ chip, children }: {
    chip: string;
} & Each<string>) => import("react").JSX.Element;
declare const _Search: (props: Props) => import("react").JSX.Element;
declare const _Preview: ({ children, className, ...rest }: Props) => import("react").JSX.Element | null;
export declare const Main: typeof _Main & {
    Head: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Breadcrumb: typeof _Breadcrumb;
    Band: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Pinned: typeof _Pinned;
    Options: typeof _Options;
    Search: typeof _Search;
    List: typeof _List;
    Item: typeof Row;
    CheckAll: typeof _CheckAll;
    Empty: typeof _Empty;
    Canvas: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
};
export declare const Preview: typeof _Preview & {
    Head: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
};
export {};
