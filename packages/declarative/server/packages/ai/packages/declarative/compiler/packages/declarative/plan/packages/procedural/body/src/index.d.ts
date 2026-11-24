import type { Op } from '@ai-ax/server-ai-share';
export declare const TOKEN: {
    $acc: string;
};
export declare const bodyOf: ({ model, maxTokens, system, messages, prompt, url, name }: Op) => {
    model: any;
    max_tokens: any;
    stream: boolean;
    fallbacks: string;
    system?: {
        type: string;
        text: any;
        cache_control: {
            type: string;
        };
    }[] | undefined;
    messages: any[];
    mcp_servers: {
        type: string;
        url: any;
        name: any;
        authorization_token: {
            $acc: string;
        };
    }[];
    tools: {
        type: string;
        mcp_server_name: any;
    }[];
};
