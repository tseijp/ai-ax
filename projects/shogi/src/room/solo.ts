import { connect } from './sync'
import { setPlay } from './play'
export const solo = () => {
        setPlay('solo', { side: () => 'both', after: () => {} })
        connect()
}
