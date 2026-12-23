const _ENDS = ['done', 'fail']

const _passed = (value: any) => ({ value })

const _failed = (error: any) => ({ error: String(error?.message ?? error), cause: error })

export const settled = ([kind, value, cause]: any[]): Promise<any> => (kind === 'done' ? Promise.resolve(value) : Promise.reject(cause ?? new Error(value)))

type Devices = Record<string, (args: any[], own: any) => any>

export const createPump = () => {
        const _trace: any[][] = []
        let _isDebug = false
        return {
                async until(devices: Devices, first: any[], told: (reply: { error?: string; value?: any }) => any[], own: any = null) {
                        let ask = first
                        while (!_ENDS.includes(ask[0])) {
                                if (_isDebug) _trace.push(ask)
                                const made = devices[ask[0]](ask.slice(1), own)
                                const reply = made instanceof Promise ? await made.then(_passed, _failed) : made
                                ask = [...told(reply), reply.cause]
                        }
                        return ask
                },
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
