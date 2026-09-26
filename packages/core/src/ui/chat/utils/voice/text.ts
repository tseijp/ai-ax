import { markdown } from '../markdown'
export const createSpeechText = () => {
        const clean = (line: string) => line.replace(/[^0-9A-Za-zぁ-んァ-ヴー一-龠々\s]/g, ' ').replace(/\s+/g, ' ').trim()
        const extract = (text: string): string => {
                const el = document.createElement('div')
                el.innerHTML = markdown.render(text)
                el.querySelectorAll('pre').forEach((pre) => pre.remove())
                return el.textContent ?? ''
        }
        const lines = (text: string): string[] => extract(text).split('\n').map(clean).filter((line) => line !== '')
        return { lines }
}
