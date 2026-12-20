// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

// URL と i18n/<key> に使う tag、一覧に出す名前、英語での名前
const LIST = [
        ['am', 'አማርኛ', 'Amharic'],
        ['bn', 'বাংলা', 'Bangla'],
        ['bho', 'भोजपुरी', 'Bhojpuri'],
        ['zh-Hans', '中文（简体）', 'Chinese (Simplified)'],
        ['zh-Hant', '中文（繁體）', 'Chinese (Traditional)'],
        ['da', 'dansk', 'Danish'],
        ['nl', 'Nederlands', 'Dutch'],
        ['en', 'English (United States)', 'English (United States)'],
        ['fil', 'Filipino', 'Filipino'],
        ['fi', 'suomi', 'Finnish'],
        ['fr', 'français (France)', 'French (France)'],
        ['de', 'Deutsch (Deutschland)', 'German (Germany)'],
        ['gu', 'ગુજરાતી', 'Gujarati'],
        ['ha', 'Hausa', 'Hausa'],
        ['hi', 'हिन्दी (भारत)', 'Hindi (India)'],
        ['id', 'Indonesia (Indonesia)', 'Indonesian (Indonesia)'],
        ['it', 'italiano (Italia)', 'Italian (Italy)'],
        ['ja', '日本語 (日本)', 'Japanese (Japan)'],
        ['kn', 'ಕನ್ನಡ', 'Kannada'],
        ['ko', '한국어(대한민국)', 'Korean (South Korea)'],
        ['ml', 'മലയാളം', 'Malayalam'],
        ['mr', 'मराठी', 'Marathi'],
        ['nb', 'norsk bokmål', 'Norwegian Bokmål'],
        ['pt-BR', 'português (Brasil)', 'Portuguese (Brazil)'],
        ['ru', 'русский', 'Russian'],
        ['es-419', 'español (Latinoamérica)', 'Spanish (Latin America)'],
        ['es', 'español (España)', 'Spanish (Spain)'],
        ['sw', 'Kiswahili', 'Swahili'],
        ['sv', 'svenska', 'Swedish'],
        ['ta', 'தமிழ்', 'Tamil'],
        ['te', 'తెలుగు', 'Telugu'],
        ['th', 'ไทย', 'Thai'],
        ['tr', 'Türkçe', 'Turkish'],
        ['uk', 'українська', 'Ukrainian'],
        ['vi', 'Tiếng Việt', 'Vietnamese'],
        ['yo', 'Èdè Yorùbá', 'Yoruba'],
]

export const DEFAULT = 'en'

export const LOCALES = LIST.map(([key]) => key)

export const CONFIGS = Object.fromEntries(LIST.map(([key, label]) => [key, { label }]))

export const NAMES = Object.fromEntries(LIST.map(([key, , name]) => [key, name]))
