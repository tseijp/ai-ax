import { Hints, Model, Models, Palette, Starters, Talk } from './list.tsx';
type Props = Record<string, any>;
declare const _Chat: ({ width, left, top, bottom, min, children, ...rest }: Props) => import("react").JSX.Element | null;
declare const _Grip: ({ children, ...rest }: Props) => import("react").JSX.Element;
declare const _Main: ({ children, ...rest }: Props) => import("react").JSX.Element;
declare const _Hello: ({ children, ...rest }: Props) => import("react").JSX.Element | null;
declare const _Typing: ({ children, ...rest }: Props) => import("react").JSX.Element | null;
declare const _Input: ({ children, line, max, ...rest }: Props) => import("react").JSX.Element;
declare const _Send: ({ children, ...rest }: Props & {
    children: (state: string) => any;
}) => import("react").JSX.Element;
declare const _Voice: ({ children, ...rest }: Props) => import("react").JSX.Element;
declare const _Button: ({ children, type, ...rest }: Props) => import("react").JSX.Element;
declare const _Close: (props: Props) => import("react").JSX.Element;
export declare const Chat: typeof _Chat & {
    Button: typeof _Button;
    Close: typeof _Close;
    Grip: typeof _Grip;
    Head: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Main: typeof _Main;
    Hello: typeof _Hello;
    Starters: typeof Starters;
    Talk: typeof Talk;
    Typing: typeof _Typing;
    Hints: typeof Hints;
    Foot: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Palette: typeof Palette;
    Input: typeof _Input;
    Send: typeof _Send;
    Model: typeof Model;
    Models: typeof Models;
    Voice: typeof _Voice;
};
export {};
