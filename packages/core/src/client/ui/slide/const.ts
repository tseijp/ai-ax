import { formatAlignCenter, formatAlignJustify, formatAlignLeft, formatAlignRight, formatBold, formatColorText, formatItalic, formatUnderlined, link, mood, article, buttonsAlt, calendarMonth, expand, formsAddOn, horizontalRule, mapIcon, monitoring, slideshow, smartDisplay, spaceBar, share, tableChart, toc, viewCarousel, textFields, image, code, tableIcon, barChart, computer, mobile, tabletIcon } from './utils/icons'
export { headings, headingSizes } from './utils/rich/schema'
export const TRACKS = 12
export const handles = ['left-0 top-1/2 -translate-x-1/2 -translate-y-1/2', 'right-0 top-1/2 translate-x-1/2 -translate-y-1/2', 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2', 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2', 'bottom-0 right-0 translate-x-1/2 translate-y-1/2']
export const styles: { label: string; swatch: string; ink: string; border?: boolean }[] = [
        { label: 'スタイル 1', swatch: '#ffffff', ink: '#202124', border: true },
        { label: 'スタイル 2', swatch: '#f2f2f2', ink: '#202124', border: true },
        { label: 'スタイル 3', swatch: '#1f6c93', ink: '#ffffff' },
]
export const formatBtns = [
        { id: 'bold', icon: formatBold, title: '太字', toggle: true },
        { id: 'italic', icon: formatItalic, title: '斜体', toggle: true },
        { id: 'underline', icon: formatUnderlined, title: '下線', toggle: true },
        { id: 'color', icon: formatColorText, title: 'テキストの色' },
        { id: 'link', icon: link, title: 'リンクを挿入' },
        { id: 'emoji', icon: mood, title: '絵文字' },
]
export const blocks = ['img-text', 'imgs-text', 'side-large', 'cols3', 'pairs', 'row4']
export const widgets = [
        { icon: expand, label: '縦並び' },
        { icon: toc, label: '目次' },
        { icon: viewCarousel, label: '画像カルーセル' },
        { icon: buttonsAlt, label: 'ボタン' },
        { icon: horizontalRule, label: '分割線を追加' },
        { icon: spaceBar, label: 'スペーサー' },
        { icon: share, label: 'ソーシャル リンク' },
        { icon: smartDisplay, label: 'YouTube' },
        { icon: calendarMonth, label: 'カレンダー' },
        { icon: mapIcon, label: '地図' },
        { icon: article, label: 'ドキュメント' },
        { icon: slideshow, label: 'スライド' },
        { icon: tableChart, label: 'スプレッドシート' },
        { icon: formsAddOn, label: 'フォーム' },
        { icon: monitoring, label: 'グラフ' },
]
export const btnStyles = [
        { id: 'fill', label: '塗りつぶし' },
        { id: 'outline', label: 'アウトライン' },
        { id: 'text', label: 'テキスト' },
]
export const buttonLook = (btn: string, swatch: string, inverted?: boolean) => {
        const main = inverted ? '#ffffff' : swatch
        const sub = inverted ? swatch : '#ffffff'
        if (btn === 'fill') return { background: main, color: sub }
        if (btn === 'outline') return { border: `1px solid ${main}`, color: main }
        return { color: main }
}
export const collapseLook = (inverted?: boolean) => ({ line: inverted ? 'border-white' : 'border-[#3c4043]', toggle: inverted ? 'text-white' : 'text-[#5e5e5e]' })
export const socialScales = ['大', '中', '小']
export const socialShapes = [
        { id: 'none', label: '形なし' },
        { id: 'circle', label: '円' },
        { id: 'square', label: 'スクエア' },
]
export const socialTones = [
        { id: 'brand', label: 'サービス色' },
        { id: 'black', label: '黒' },
        { id: 'white', label: '白' },
        { id: 'gray', label: 'グレー' },
]
export const swatches = ['#1f6c93', '#c12872', '#138275', '#814793', '#323232', '#000000']
export const themes: { id: string; label: string; bg: string; ink: string; font?: string; deco?: string }[] = [
        { id: 'simple', label: 'シンプル', bg: '#374850', ink: '#ffffff' },
        { id: 'aristotle', label: 'アリストテレス', bg: '#ffffff', ink: '#202124', deco: 'bar' },
        { id: 'diplomat', label: 'ディプロマット', bg: '#e1dfdb', ink: '#202124', font: 'serif', deco: 'frame' },
]
export const fonts = ['デフォルト', 'クラシック', 'モダン']
export const fontFamilies = ['Open Sans', 'Roboto', 'Lato', 'Montserrat', 'Oswald', 'Merriweather', 'Playfair Display', 'Arial', 'Georgia', 'Courier New']
export const fontSizes = [6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 24, 30, 36, 48, 60, 72, 96]
export const spacings = [1, 1.15, 1.25, 1.5, 2]
export const aligns = [
        { id: 'left', label: '左寄せ', icon: formatAlignLeft },
        { id: 'center', label: '中央揃え', icon: formatAlignCenter },
        { id: 'right', label: '右寄せ', icon: formatAlignRight },
        { id: 'justify', label: '両端揃え', icon: formatAlignJustify },
]
export const emojis = ['😀', '😂', '😍', '🥳', '😎', '🤔', '😢', '😮', '👍', '👏', '🙏', '💪', '❤️', '💯', '🔥', '✨', '🎉', '🎊', '🌟', '⚡', '📷', '📌', '✅', '❗', '💡', '📣', '🚀', '🌈', '☀️', '🍀']
export const pageFont = (themeId: string, font: string) => {
        if (themeId === 'diplomat' || font === 'クラシック') return { fontFamily: 'Georgia, serif' }
        if (font === 'モダン') return { fontFamily: 'Futura, Arial, sans-serif' }
        return {}
}
export const rowItems = [
        { id: 'text', icon: textFields, color: '#4185f4', label: 'テキスト' },
        { id: 'image', icon: image, color: '#ea4335', label: '画像' },
        { id: 'table', icon: tableIcon, color: '#33a854', label: '表' },
        { id: 'chart', icon: barChart, color: '#33a854', label: 'グラフ' },
        { id: 'group', icon: expand, color: '#8b8b8b', label: '縦並び', top: true },
        { id: 'divider', icon: horizontalRule, color: '#8b8b8b', label: '横線' },
        { id: 'embed', icon: code, color: '#fbbc04', label: '埋め込む' },
]
export const blocksLabel = 'コンテンツ ブロック'
export const orderMenu = [
        { id: 'tree', label: 'ページの順番' },
        { id: 'updated', label: '最終更新が新しい順' },
        { id: 'name', label: '名前順' },
        { id: 'reverse', label: '逆順' },
]
export const rowLabel = '行'
export const orderLabel = '並べ替え'
export const noPageLabel = 'ページがありません'
export const noRowLabel = '行がありません'
export const onePageLabel = '他のページがありません'
export const oneRowLabel = '他の行がありません'
export const lastPageLabel = '最後のページは削除できません'
export const emptyPageLabel = '列を追加して内容を作成します'
export const pickAll = 'すべてのページ'
export const devices = [
        { id: 'phone', label: 'スマートフォン', cols: 4, icon: mobile },
        { id: 'tablet', label: 'タブレット', cols: 6, icon: tabletIcon },
        { id: 'pc', label: 'PC', cols: 12, icon: computer },
]
export const descriptions: Record<string, string> = {
        heading: '段落の見出しレベル。題名 / 見出し / 小見出し / 標準テキスト / 文字サイズ小 で文字の大きさと太さが決まる',
        font: '文字の書体。選択範囲の文字だけに効く',
        size: '文字の大きさ px。見出しレベルの既定値を上書きする',
        bold: '太字をトグルする',
        italic: '斜体をトグルする',
        underline: '下線をトグルする',
        strike: '取り消し線をトグルする',
        color: '文字色。パレットの + で任意の色を追加できる',
        highlight: '文字の背景色',
        link: '選択範囲をリンクにする。同じ site のページ名も候補に出る',
        align: '段落の配置 (左 / 中央 / 右 / 両端)',
        spacing: '行間隔。段落前後の間隔は「カスタムの間隔」から',
        list: '箇条書きと番号付きリストをトグルする',
        indent: '段落のインデントを 1 段ずつ増減する',
        clear: '文字装飾を全て外して標準テキストに戻す',
        emoji: '絵文字をカーソル位置に入れる',
}
