import YProvider from 'y-partyserver/provider'

const _SEEN = 60000

const _HIDDEN = 3600000

const _HELD = 60000

// @NOTE partyserver は、開けない room の websocket も 1 度 accept してから close する。y-partyserver は accept した時点で backoff を初期値に戻すので、そのままでは 0.1 秒ごとに無制限に reconnect し続ける。同期してから 60 秒続いた接続だけを、接続に成功したと判定する
export const createLine = (host: string, room: string, doc: any, options: { party: string; connectionId?: string }) => {
        const provider = new YProvider(host, room, doc, options)
        const _isSeen = () => document.visibilityState !== 'hidden'
        let _tries = 0
        let _since = Infinity
        const _closed = () => {
                _tries = Date.now() - _since > _HELD ? 0 : _tries + 1
                _since = Infinity
                provider.wsUnsuccessfulReconnects = _tries
                provider.maxBackoffTime = _isSeen() ? _SEEN : _HIDDEN
        }
        const _again = () => {
                if (!provider.shouldConnect || provider.ws) return
                _tries = 0
                void provider.connect()
        }
        provider.on('sync', (isOn: boolean) => void (isOn && (_since = Date.now())))
        provider.on('connection-close', _closed)
        window.addEventListener('online', _again)
        document.addEventListener('visibilitychange', () => _isSeen() && _again())
        return provider
}
