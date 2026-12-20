import { translate } from '@docusaurus/Translate'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import { Free } from './free'

interface LoginProps {
        label?: string
}

interface Fields {
        login: string
}

export const Login = ({ label = translate({ id: 'ax.login', message: 'Log in' }) }: LoginProps) => {
        const { siteConfig } = useDocusaurusContext()
        const { login } = siteConfig.customFields as unknown as Fields
        return (
                <div className="ax-go">
                        <a className="ax-pill" href={login}>
                                {label}
                        </a>
                        <span className="ax-note">
                                <Free />
                        </span>
                </div>
        )
}
