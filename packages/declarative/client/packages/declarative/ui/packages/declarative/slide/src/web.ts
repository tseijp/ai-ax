export default await WebAssembly.compileStreaming(fetch(new URL('./slide.wasm', import.meta.url)))
