import { useMemo, useState } from 'react'
import { useLocation } from '@docusaurus/router'
import { translate } from '@docusaurus/Translate'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import { createRank } from './rank'
import type { FormEvent, ToggleEvent } from 'react'
import type { Props } from '@theme/NavbarItem/LocaleDropdownNavbarItem'

interface Fields {
        names: Record<string, string>
}

interface ItemProps {
        locale: string
        rest: string
}

const pickLonger = (a: string, b: string) => (a.length > b.length ? a : b)

// 言語の先頭を外した path
const useRest = () => {
        const { i18n } = useDocusaurusContext()
        const { pathname } = useLocation()
        const bases = i18n.locales.map((locale) => i18n.localeConfigs[locale].baseUrl)
        const base = bases.filter((url) => `${pathname}/`.startsWith(url)).reduce(pickLonger, '')
        return pathname.slice(base.length)
}

const useNames = () => (useDocusaurusContext().siteConfig.customFields as unknown as Fields).names

const Item = ({ locale, rest }: ItemProps) => {
        const { i18n } = useDocusaurusContext()
        const names = useNames()
        const { label, htmlLang, baseUrl } = i18n.localeConfigs[locale]
        const isNow = locale === i18n.currentLocale
        return (
                <li>
                        <a href={baseUrl + rest} lang={htmlLang} hrefLang={htmlLang} aria-current={isNow ? 'true' : undefined}>
                                <span>{label}</span>
                                <small lang="en">{names[locale]}</small>
                        </a>
                </li>
        )
}

const LocaleDropdownNavbarItem = ({ mobile }: Props) => {
        const { i18n } = useDocusaurusContext()
        const names = useNames()
        const rest = useRest()
        const [query, setQuery] = useState('')
        const given = i18n.locales.map((locale) => [i18n.localeConfigs[locale].label, names[locale]])
        const rank = useMemo(() => createRank(i18n.locales, given, i18n.currentLocale), [])
        const label = translate({ id: 'theme.navbar.mobileLanguageDropdown.label', message: 'Languages' })
        const title = translate({ id: 'ax.lang.title', message: 'Choose your language' })
        const hint = translate({ id: 'ax.lang.search', message: 'Search languages' })
        const none = translate({ id: 'ax.lang.none', message: 'No matching languages' })
        const found = rank.find(query)

        // Enter で先頭の候補へ移動
        const go = (event: FormEvent<HTMLFormElement>) => {
                event.preventDefault()
                event.currentTarget.querySelector('a')?.click()
        }

        // 開いたら検索へ focus (touch を除く)、閉じたら入力を消す
        const toggle = (event: ToggleEvent<HTMLFormElement>) => {
                const isOpen = event.newState === 'open'
                const isFine = matchMedia('(pointer: fine)').matches
                if (!isOpen) return setQuery('')
                if (isFine) event.currentTarget.querySelector('input')?.focus()
        }

        if (mobile) return null
        return (
                <>
                        <button className="ax-round ax-lang" type="button" popoverTarget="ax-langs" aria-label={label}>
                                <span className="ax-icon ax-icon-lang" />
                        </button>
                        <form className="ax-langs" id="ax-langs" popover="auto" onSubmit={go} onToggle={toggle}>
                                <p>{title}</p>
                                <label>
                                        <span className="ax-icon ax-icon-search" />
                                        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={hint} aria-label={hint} autoComplete="off" />
                                </label>
                                <ul>
                                        {found.map((locale) => (
                                                <Item locale={locale} rest={rest} key={locale} />
                                        ))}
                                </ul>
                                {found.length === 0 && <small>{none}</small>}
                        </form>
                </>
        )
}

export default LocaleDropdownNavbarItem
