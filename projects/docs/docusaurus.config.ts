import { themes as prismThemes } from 'prism-react-renderer'
import { CONFIGS, DEFAULT, LOCALES, NAMES } from './locales'
import type { Config } from '@docusaurus/types'
import type * as Preset from '@docusaurus/preset-classic'

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const FAMILY = 'family=Inter:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;700'

const FONT = `https://fonts.googleapis.com/css2?${FAMILY}&display=swap`

const LOAD = `addEventListener('load',()=>document.head.appendChild(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'${FONT}'})))`

const HEAD = [
        { tagName: 'link', attributes: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
        { tagName: 'link', attributes: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' } },
        { tagName: 'script', attributes: {}, innerHTML: LOAD },
        { tagName: 'noscript', attributes: {}, innerHTML: `<link rel="stylesheet" href="${FONT}">` },
]

const LOGIN = 'https://folder.glre.dev/api/auth/signin?callbackUrl=https%3A%2F%2Ffolder.glre.dev%2F'

const config: Config = {
        title: 'ai-ax',
        tagline: 'One workspace for files, pages, schedules, records, reports, and music',
        favicon: 'img/icon/support_agent.svg',

        // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
        future: {
                v4: true, // Improve compatibility with the upcoming Docusaurus v4
                faster: {
                        swcHtmlMinimizer: false,
                },
        },

        // Set the production url of your site here
        url: 'https://info.glre.dev',
        // Set the /<baseUrl>/ pathname under which your site is served
        // For GitHub pages deployment, it is often '/<projectName>/'
        baseUrl: '/',

        // GitHub pages deployment config.
        // If you aren't using GitHub pages, you don't need these.
        organizationName: 'tseijp', // Usually your GitHub org/user name.
        projectName: 'aiax', // Usually your repo name.

        onBrokenLinks: 'throw',

        // Locales live in ./locales.ts
        i18n: {
                defaultLocale: DEFAULT,
                locales: LOCALES,
                localeConfigs: CONFIGS,
        },

        headTags: HEAD,

        customFields: {
                login: LOGIN,
                names: NAMES,
        },

        presets: [
                [
                        'classic',
                        {
                                docs: {
                                        routeBasePath: '/',
                                        sidebarPath: './sidebars.ts',
                                        breadcrumbs: false,
                                },
                                blog: false,
                                theme: {
                                        customCss: ['token', 'base', 'bar', 'menu', 'foot', 'head', 'page', 'shot', 'part', 'print', 'zoom', 'lang'].map((name) => `./src/css/${name}.css`),
                                },
                        } satisfies Preset.Options,
                ],
        ],

        themeConfig: {
                // Replace with your project's social card
                image: 'shot/folder.png',
                colorMode: {
                        defaultMode: 'light',
                        disableSwitch: true,
                        respectPrefersColorScheme: false,
                },
                navbar: {
                        title: 'Folder',
                        logo: {
                                alt: '',
                                src: 'img/icon/folder.svg',
                                width: 24,
                                height: 24,
                        },
                        items: [
                                { type: 'localeDropdown', position: 'right' },
                                {
                                        href: LOGIN,
                                        label: 'Log in',
                                        position: 'right',
                                        target: '_self',
                                        className: 'ax-login',
                                },
                        ],
                },
                prism: {
                        theme: prismThemes.github,
                        darkTheme: prismThemes.dracula,
                },
        } satisfies Preset.ThemeConfig,
}

export default config
