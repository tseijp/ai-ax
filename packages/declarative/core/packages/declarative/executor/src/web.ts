export default await WebAssembly.compileStreaming(fetch(new URL('./core.wasm', import.meta.url)))
