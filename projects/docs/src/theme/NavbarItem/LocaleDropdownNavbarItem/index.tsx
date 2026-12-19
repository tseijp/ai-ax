import { useLocation } from '@docusaurus/router'
import { translate } from '@docusaurus/Translate'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import type { Props } from '@theme/NavbarItem/LocaleDropdownNavbarItem'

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

const Item = ({ locale, rest }: ItemProps) => {
        const { i18n } = useDocusaurusContext()
        const { label, htmlLang, baseUrl } = i18n.localeConfigs[locale]
        const isNow = locale === i18n.currentLocale
        return (
                <li>
                        <a href={baseUrl + rest} lang={htmlLang} hrefLang={htmlLang} aria-current={isNow ? 'true' : undefined}>
                                {label}
                        </a>
                </li>
        )
}

const LocaleDropdownNavbarItem = ({ mobile }: Props) => {
        const { i18n } = useDocusaurusContext()
        const rest = useRest()
        const label = translate({ id: 'theme.navbar.mobileLanguageDropdown.label', message: 'Languages' })
        if (mobile) return null
        return (
                <>
                        <button className="ax-round ax-lang" type="button" popoverTarget="ax-langs" aria-label={label}>
                                <span className="ax-icon ax-icon-lang" />
                        </button>
                        <ul className="ax-langs" id="ax-langs" popover="auto">
                                {i18n.locales.map((locale) => (
                                        <Item locale={locale} rest={rest} key={locale} />
                                ))}
                        </ul>
                </>
        )
}

export default LocaleDropdownNavbarItem
