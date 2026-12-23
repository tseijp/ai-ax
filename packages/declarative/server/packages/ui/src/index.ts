import { createCompiler, types } from '@ai-ax/server-ui-compiler'
import { createExecutor } from '@ai-ax/server-ui-executor'
import type { Tree } from '@ai-ax/share'
import type { Input, Op } from '@ai-ax/server-ui-share'

export const createUI = (input: Input) => {
        const _compiler = createCompiler()
        const _executor = createExecutor(input)
        const _trace: any[][] = []
        let _isDebug = false
        const compile = (op: Op, tree?: Tree) => {
                const late = tree ? [] : _executor.late()
                if (late.length) _compiler.sync(late)
                return _compiler.compile(op, tree)
        }
        const execute = async (bytes: Uint8Array) => {
                if (_isDebug) _trace.push(..._compiler.explain(bytes))
                return _executor.run(bytes)
        }
        return {
                types,
                compile,
                explain: _compiler.explain,
                snap: _executor.snap,
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
                execute,
                run: async (op: Op) => execute(compile(op)),
        }
}

export { OPS } from '@ai-ax/server-ui-compiler'

export { ORIGIN, STYLE } from '@ai-ax/server-ui-share'
