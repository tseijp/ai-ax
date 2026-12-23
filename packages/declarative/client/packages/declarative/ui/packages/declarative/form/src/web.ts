export default await WebAssembly.compileStreaming(fetch(new URL('./form.wasm', import.meta.url)))
