export default await WebAssembly.compileStreaming(fetch(new URL('./compiler.wasm', import.meta.url)))
