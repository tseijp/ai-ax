export default await WebAssembly.compileStreaming(fetch(new URL('./excel.wasm', import.meta.url)))
