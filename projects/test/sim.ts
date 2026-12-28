import { test } from 'ai-ax/test'

// @NOTE ai-ax 自身の状態空間の entry point。framework からの request (boot、call、kill) を、kinds が作った node へ dispatch する。feed は form と同じ名前の関数を呼び、無ければ apply を呼ぶ
export const worldOf = (rules: Record<string, string>) => {
        const world = test({ rules })
        return {
                world,
                start(title: string, kinds: Record<string, (name: string) => any>) {
                        const nodes = new Map<string, any>()
                        const send = async ([verb, id, call, payload]: any[]) => {
                                if (verb === 'boot') return void nodes.set(id, await kinds[call](payload))
                                const node = nodes.get(id)
                                if (verb === 'kill') return (nodes.delete(id), node?.kill?.())
                                if (!node) return Promise.reject(new Error('not booted'))
                                if (call !== 'apply') return node[call]?.(payload)
                                return node[payload.form] ? node[payload.form](payload.input) : node.apply(payload)
                        }
                        return world.start({ send, title })
                },
        }
}
