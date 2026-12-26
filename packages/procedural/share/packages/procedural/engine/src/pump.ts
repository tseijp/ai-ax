const _passed = (value: any) => ({ value })

const _failed = (error: any) => ({ error: String(error?.message ?? error), cause: error })

export const settled = ([kind, value, cause]: any[]): Promise<any> => (kind === 'done' ? Promise.resolve(value) : Promise.reject(cause ?? new Error(value)))

type Devices = Record<string, (args: any[], own: any) => any>

export const createPump = () => {
        const _trace: any[][] = []
        let _isDebug = false
        return {
                async until(devices: Devices, first: any[], told: (reply: { error?: string; value?: any }) => any[], own: any = null) {
                        let _ask = first
                        while (Object.hasOwn(devices, _ask[0])) {
                                if (_isDebug) _trace.push(_ask)
                                const _made = devices[_ask[0]](_ask.slice(1), own)
                                const _reply = _made instanceof Promise ? await _made.then(_passed, _failed) : _made
                                _ask = [...told(_reply), _reply.cause]
                        }
                        return _ask
                },
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
