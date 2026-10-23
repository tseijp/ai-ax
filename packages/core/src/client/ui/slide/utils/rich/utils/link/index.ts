// 宣言側は {...linkProps(href)} で spread するだけ。
// 同一ホストのリンクは新規タブを開かず、同じタブで遷移する。
export const linkProps = (href?: string) => {
        if (!href) return { href: undefined }
        let external = false
        try {
                external = new URL(href, location.href).host !== location.host
        } catch {
                external = false
        }
        if (external) return { href, target: '_blank', rel: 'noopener noreferrer' }
        return { href }
}
