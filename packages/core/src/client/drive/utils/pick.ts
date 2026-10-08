import { url } from './url'
export const pick = (directory: boolean) =>
        new Promise<File[]>((res) => {
                const input = document.createElement('input') as any
                input.type = 'file'
                input.multiple = true
                input.webkitdirectory = directory
                input.oncancel = () => res([])
                input.onchange = () => res(Array.from(input.files ?? []))
                input.click()
        })
export const save = (id: string, name: string) => {
        const a = document.createElement('a')
        a.href = url(id)
        a.download = name
        document.body.appendChild(a)
        a.click()
        a.remove()
}
export const delay = (ms: number) => new Promise((res) => setTimeout(res, ms))
