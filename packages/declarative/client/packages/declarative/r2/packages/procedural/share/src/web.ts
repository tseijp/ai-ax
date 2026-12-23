export default await WebAssembly.compileStreaming(fetch(new URL('./r2.wasm', import.meta.url)))
