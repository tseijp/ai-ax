export default await WebAssembly.compileStreaming(fetch(new URL('./step.wasm', import.meta.url)))
