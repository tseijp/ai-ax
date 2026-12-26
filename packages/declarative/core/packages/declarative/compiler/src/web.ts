export default await WebAssembly.compileStreaming(fetch(new URL('./pass.wasm', import.meta.url)))
