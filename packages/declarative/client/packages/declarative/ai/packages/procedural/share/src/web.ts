export default await WebAssembly.compileStreaming(fetch(new URL('./ai.wasm', import.meta.url)))
