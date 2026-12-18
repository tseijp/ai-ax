import useDocusaurusContext from '@docusaurus/useDocusaurusContext'

interface LoginProps {
        label?: string
}

interface Fields {
        login: string
        storage: string
}

export const Login = ({ label = 'ログイン' }: LoginProps) => {
        const { siteConfig } = useDocusaurusContext()
        const { login, storage } = siteConfig.customFields as unknown as Fields
        return (
                <div className="ax-go">
                        <a className="ax-pill" href={login}>
                                {label}
                        </a>
                        <span className="ax-note">{storage}</span>
                </div>
        )
}
