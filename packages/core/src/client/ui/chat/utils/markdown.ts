import MarkdownIt from 'markdown-it'
export const createMarkdown = () => {
        const md = new MarkdownIt({ linkify: true, breaks: true })
        const render = (text: string): string => md.render(text)
        const plain = (text: string): string => {
                const el = document.createElement('div')
                el.innerHTML = render(text)
                return el.textContent?.trim() ?? ''
        }
        return { render, plain }
}
export const markdown = createMarkdown()
