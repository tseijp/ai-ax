import { themes as prismThemes } from 'prism-react-renderer'
import type { Config } from '@docusaurus/types'
import type * as Preset from '@docusaurus/preset-classic'

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
        title: 'ai-ax',
        tagline: '書くのは AI。乾かすのは、あなた。',
        favicon: 'img/favicon.svg',

        // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
        future: {
                v4: true, // Improve compatibility with the upcoming Docusaurus v4
                faster: {
                        swcHtmlMinimizer: false,
                }
        },

        // Set the production url of your site here
        url: 'https://ai-ax.glre.dev',
        // Set the /<baseUrl>/ pathname under which your site is served
        // For GitHub pages deployment, it is often '/<projectName>/'
        baseUrl: '/',

        // GitHub pages deployment config.
        // If you aren't using GitHub pages, you don't need these.
        organizationName: 'tseijp', // Usually your GitHub org/user name.
        projectName: 'aiax', // Usually your repo name.

        onBrokenLinks: 'throw',

        // Even if you don't use internationalization, you can use this field to set
        // useful metadata like html lang. For example, if your site is Chinese, you
        // may want to replace "en" with "zh-Hans".
        i18n: {
                defaultLocale: 'ja',
                locales: ['ja'],
        },

        stylesheets: ['https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap'],

        customFields: {
                login: 'https://folder.glre.dev',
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
                                        customCss: ['./src/css/token.css', './src/css/base.css', './src/css/tag.css'],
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
                        title: 'ai-ax',
                        items: [
                                {
                                        href: 'https://folder.glre.dev',
                                        label: 'ログイン',
                                        position: 'right',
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
