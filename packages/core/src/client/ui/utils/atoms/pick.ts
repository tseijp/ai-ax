export const pickFiles = (accept: string, multiple = false) =>
        new Promise<File[]>((res) => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = accept
                input.multiple = multiple
                input.oncancel = () => res([])
                input.onchange = () => res(Array.from(input.files ?? []))
                input.click()
        })
export const readDataUrl = (f: File) =>
        new Promise<string>((res) => {
                const r = new FileReader()
                r.onload = () => res(String(r.result))
                r.readAsDataURL(f)
        })
export const download = (name: string, text: string, type = 'text/csv') => {
        const url = URL.createObjectURL(new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), text], { type }))
        const a = document.createElement('a')
        a.href = url
        a.download = name
        a.click()
        URL.revokeObjectURL(url)
}
