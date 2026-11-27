import type { ReactNode } from 'react';
type Props = Record<string, any>;
declare const _Days: ({ today, children, ...rest }: Props & {
    children: (day: {
        date: string;
        isToday: boolean;
        isMonth: boolean;
    }) => ReactNode;
}) => import("react").JSX.Element;
declare const _Hours: ({ date, call, children, ...rest }: Props & {
    children: (hour: number) => ReactNode;
}) => import("react").JSX.Element;
declare const _Shift: ({ dir, children, ...rest }: Props) => import("react").JSX.Element;
declare const _View: ({ view, children, ...rest }: Props) => import("react").JSX.Element;
export declare const Plan: ((props: {
    [x: string]: any;
}) => import("react").ReactElement<{
    'data-part': string;
}, string | import("react").JSXElementConstructor<any>>) & {
    Days: typeof _Days;
    Hours: typeof _Hours;
    Shift: typeof _Shift;
    View: typeof _View;
    Event: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
};
export {};
