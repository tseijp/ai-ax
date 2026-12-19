// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

// key は URL と i18n/<key> に使う tag、値は一覧に出す名前
const LABELS = {
        am: 'አማርኛ',
        bn: 'বাংলা',
        bho: 'भोजपुरी',
        'zh-Hans': '中文（简体）',
        'zh-Hant': '中文（繁體）',
        da: 'dansk',
        nl: 'Nederlands',
        en: 'English (United States)',
        fil: 'Filipino',
        fi: 'suomi',
        fr: 'français (France)',
        de: 'Deutsch (Deutschland)',
        gu: 'ગુજરાતી',
        ha: 'Hausa',
        hi: 'हिन्दी (भारत)',
        id: 'Indonesia (Indonesia)',
        it: 'italiano (Italia)',
        ja: '日本語 (日本)',
        kn: 'ಕನ್ನಡ',
        ko: '한국어(대한민국)',
        ml: 'മലയാളം',
        mr: 'मराठी',
        nb: 'norsk bokmål',
        'pt-BR': 'português (Brasil)',
        ru: 'русский',
        'es-419': 'español (Latinoamérica)',
        es: 'español (España)',
        sw: 'Kiswahili',
        sv: 'svenska',
        ta: 'தமிழ்',
        te: 'తెలుగు',
        th: 'ไทย',
        tr: 'Türkçe',
        uk: 'українська',
        vi: 'Tiếng Việt',
        yo: 'Èdè Yorùbá',
}

const toConfig = ([key, label]: string[]) => [key, { label }]

export const DEFAULT = 'ja'

export const LOCALES = Object.keys(LABELS)

export const CONFIGS = Object.fromEntries(Object.entries(LABELS).map(toConfig))
