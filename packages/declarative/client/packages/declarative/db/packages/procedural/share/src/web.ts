export default await WebAssembly.compileStreaming(fetch(new URL('./db.wasm', import.meta.url)))
