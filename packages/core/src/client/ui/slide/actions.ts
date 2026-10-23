import { z } from 'zod'
import { createModel } from './model'
import { createPages } from './utils/pages'
import { createSections } from './utils/sections'
import { createElements } from './utils/elements'
import { createPlace } from './utils/place'
import { createText } from './utils/text'
import { createBlocks } from './utils/blocks'
import { createItems } from './utils/items'
import * as rich from './utils/rich'
import { flow } from './utils/layout'
import { visibleSlot } from './utils/slot'
import { TRACKS } from './const'
import type { Ai } from 'ai-ax'
import type { SlideActions } from './types'
const sid = z.string().optional().describe('セクション id。省略時はアクティブなセクション')
const eid = z.string().optional().describe('アイテム key (形式 "セクションid:アイテムid"、縦並びグループの子は "セクションid:グループid:アイテムid")。省略時は選択中。指定すると選択もその対象へ移る')
const nid = z.string().optional().describe('作成する section の id。省略時は自動生成。結果に生成した各アイテムの key が返る')
const pid = z.string().describe('ページ id (例 p1)')
const pick = (key: string, id: string, ai: any, label: string) => ((ai[key] = id), id === '' ? `${label} closed` : `${label}: ${id}`)
export const actions = <T extends object>(a: Ai<T>): Ai<T & SlideActions> => {
        const m = createModel(a)
        const p = createPages(m)
        const s = createSections(m, { visibleSlot })
        const e = createElements(m, s, { flow })
        const l = createPlace(m, s, { flow })
        const t = createText(m, rich)
        const b = createBlocks(m, s)
        const i = createItems(m, s, b)
        return (a as any)
                .action('create_page', (input: any) => p.createPage(input ?? {}), '新しい空のページを作成して開く。parent 指定でサブページになる', { name: z.string().optional().describe('ページ名。省略時は ページN'), parent: z.string().optional().describe('親ページ id') })
                .action(
                        'rename_page',
                        ({ id, name }: { id: string; name: string }) =>
                                p.patchPage(
                                        id,
                                        () => ({ name }),
                                        () => `page renamed to ${name}`,
                                ),
                        'ページの名前を変更する',
                        { id: pid, name: z.string().describe('新しい名前') },
                )
                .action('remove_page', p.removePage, 'ページをゴミ箱 (trashed) へ移す。trashed のページへ再実行すると key ごと完全削除する 2 段階削除。ホームページは削除できない', { id: pid })
                .action('copy_page', p.copyPage, 'ページを sections ごと複製し「名前」のコピー としてすぐ下に作成する', { id: pid })
                .action('move_page', p.movePage, 'ページ tree を編集する。parent で入れ子に、before で兄弟内の位置を指定する (drag 相当)', { id: pid, parent: z.string().optional().describe('新しい親ページ id。省略で root'), before: z.string().optional().describe('この id の前に挿入。省略で末尾') })
                .action('set_page', p.setPage, '編集対象のページを切り替える (canvas がそのページの sections を表示する)', { id: pid })
                .action('pick_page', p.pickPage, 'menu 行の [行 ▼] でページを 1 つ選び、そのページだけを main いっぱいに表示する。空文字で解除して複数ページの横並びへ戻る', { id: z.string().describe('ページ id。空文字で解除') })
                .action('set_cols', ({ cols }: { cols: number }, ai: any) => ((ai.cols = Math.max(1, Math.min(TRACKS, Math.round(cols)))), `cols: ${ai.cols}`), 'menu 行の [− N +] で 12 grid の表示列数 (1〜12) を変える', { cols: z.number().describe('列数 1〜12') })
                .action('set_order', ({ order }: { order: string }, ai: any) => ((ai.order = order), `order: ${order}`), '複数ページを横に並べる順番 (tree / updated / name / reverse) を設定する', { order: z.enum(['tree', 'updated', 'name', 'reverse']).describe('並べ替え') })
                .action('set_active', ({ id }: { id: string }, ai: any) => (id !== '' && !m.section(id) ? `not found: ${id}` : ((ai.active = id), id === '' ? 'active cleared' : `active: ${id}`)), 'アクティブなセクションを切り替える。挿入系はこのセクションの下に追加される', { id: z.string().describe('セクション id。空文字で解除') })
                .action('set_zoom', ({ id }: { id: string }, ai: any) => ((ai.zoom = id), id ? `zoom: ${id}` : 'zoom closed'), 'レイアウト編集 (ページ全体を 90 度回転して 12 column 表示する拡大 view) を開閉する', { id: z.string().describe('セクション id。空文字で閉じる') })
                .action('set_select', ({ id }: { id: string }, ai: any) => (ai.tx(() => Object.assign(ai, { selected: id, formatMenu: '', range: null, ...(id ? { active: id.split(':')[0] } : {}) })), id === '' ? 'selection cleared' : `selected: ${id}`), 'セクションまたはアイテムを選択する (選択枠とツールバーが出る)。"s1" でセクション、"s1:e2" でアイテム、空文字で解除', { id: z.string().describe('"セクションid" か "セクションid:アイテムid"。空文字で解除') })
                .action('open_menu', ({ id }: { id: string }, ai: any) => pick('menu', id, ai, 'section menu'), 'セクション左の「セクションの色」popup を開閉する。空文字で閉じる', { id: z.string().describe('セクション id。空文字で閉じる') })
                .action('open_format_menu', ({ id }: { id: string }, ai: any) => pick('formatMenu', id, ai, 'format menu'), 'アイテム toolbar の dropdown を開閉する。空文字で閉じる', { id: z.string().describe('dropdown 名 (heading / font / size / color / link / emoji / more / align / spacing / highlight / gap / help / btnstyle / scale / shape / tone / imgmenu / alt / carmenu / table / chart / field)。空文字で閉じる') })
                .action(
                        'set_style',
                        ({ id, style }: { id?: string; style: string }) =>
                                s.patchSection(
                                        id,
                                        () => ({ style }),
                                        (q) => `${q.id}: ${style}`,
                                ),
                        'セクションの色スタイルを設定する',
                        { id: sid, style: z.enum(['スタイル 1', 'スタイル 2', 'スタイル 3']).describe('スタイル名') },
                )
                .action(
                        'set_section_image',
                        ({ id, src }: { id?: string; src: string }) =>
                                s.patchSection(
                                        id,
                                        () => ({ bg: src }),
                                        (q) => (src === '' ? `${q.id}: background removed` : `${q.id}: background set`),
                                ),
                        'セクションの背景画像 (URL / dataURL) を設定する。空文字で解除',
                        { id: sid, src: z.string().describe('画像 URL。空文字で解除') },
                )
                .client('upload_section_image', 'ユーザーのブラウザでファイル選択を開き、セクションの背景画像をアップロードする', { id: sid })
                .action('copy_section', (input: any) => s.copySection(input ?? {}), 'セクションをアイテムごと複製し、すぐ下に挿入する', { id: sid })
                .action('remove_section', (input: any) => s.removeSection(input ?? {}), 'セクションをアイテムごと削除する', { id: sid })
                .action('move_section', s.moveSection, 'セクションの上下の並び順を変更する (section の ::: drag 相当)', { id: z.string().describe('セクション id'), before: z.string().optional().describe('このセクション id の前に移動。省略で末尾') })
                .action(
                        'toggle_collapsible',
                        ({ id }: { id?: string } = {}, ai: any) => {
                                const tg = m.target(id)
                                if (!tg) return m.miss(id)
                                ai[tg.path] = { ...tg.value, collapsible: !tg.value.collapsible }
                                return tg.value.collapsible ? 'collapsible: off' : 'collapsible: on'
                        },
                        'セクション/アイテムの「折りたたみ可能」をトグルする',
                        { id: eid },
                )
                .action('copy_element', (input: any) => e.copyElement(input ?? {}), 'アイテムを複製する。縦並びグループの中のアイテムはグループ内のすぐ下へ、セクション直下のアイテムは新しいセクションを下に作ってそこへ複製される。結果に複製の key が返る', { id: eid })
                .action('remove_element', (input: any) => e.removeElement(input ?? {}), 'アイテムを削除する。空になった縦並びグループとセクションは自動で削除される', { id: eid })
                .action('move_element', e.moveElement, 'アイテムを移動する (::: drag 相当)。container で移動先 ("セクションid" または "セクションid:グループid") を指定でき、省略時は同じ容器内の並べ替え', { id: eid, container: z.string().optional().describe('移動先 container'), before: z.string().optional().describe('このアイテム id の前に移動。省略で末尾') })
                .action('wrap_element', l.wrapElement, 'アイテムを別のアイテムの上下に縦に並べる。対象アイテムの位置に縦並びグループを 1 層挿入し、その中に両方を入れる', { id: eid, target: z.string().describe('対象アイテム key ("セクションid:アイテムid")'), side: z.enum(['top', 'bottom']).describe('対象の上に積むか下に積むか') })
                .action('eject_element', (input: any) => l.ejectElement(input ?? {}), 'アイテムを section と section の境界へ移動する。新しい section をそこに作成してアイテムを入れる', { id: eid, before: z.string().optional().describe('このセクション id の前に新 section を作る。省略で末尾') })
                .action('place_element', l.placeElement, 'アイテムを 12 分割グリッド上へ配置する。start で開始列 (0〜11)、span で列数 (1〜12) を指定する。others で同じセクションの他アイテムの列を同時に変更でき、合計が 12 列を超えた場合は全アイテムの列数が比率で圧縮される', {
                        id: eid,
                        container: z.string().optional().describe('移動先セクション id。省略で現在のセクション'),
                        before: z.string().optional().describe('このアイテム id の前へ並べ替え (左詰め再フロー)'),
                        start: z.number().optional().describe('開始列 0〜11'),
                        span: z.number().optional().describe('列数 1〜12'),
                        height: z.number().optional().describe('高さ px'),
                        others: z
                                .array(z.object({ id: z.string(), start: z.number(), span: z.number().optional() }))
                                .optional()
                                .describe('同時に配置し直す同セクションのアイテム'),
                        items: z
                                .array(z.object({ id: z.string(), span: z.number() }))
                                .optional()
                                .describe('id が縦並びグループのとき、その子アイテムの列数を同時に固定する'),
                })
                .action('set_size', t.setSize, 'セクション/アイテムの大きさを設定する (リサイズハンドル相当)。幅は 12 分割グリッドの列数で指定する', { id: eid, width: z.number().optional().describe('幅 (12 分割グリッドの列数 1〜12)'), height: z.number().optional().describe('高さ px') })
                .action('set_text', t.setText, 'テキスト セクション/アイテムへ本文を書き込む。id 省略時は選択中の対象', { id: eid, text: z.string().describe('本文') })
                .action('set_format', t.setFormat, '選択中のテキストの書式を設定する。bold/italic/underline/strike/code はトグル、heading は段落レベル、font はフォント名、size は数値 px、color/highlight は hex (value 省略で解除)、align は left/center/right/justify、spacing は行間、before/after は段落前後 pt、list は number/bullet のトグル、indent は増減、clear で装飾解除', { id: eid, prop: z.enum(['heading', 'font', 'size', 'bold', 'italic', 'underline', 'strike', 'code', 'color', 'highlight', 'align', 'spacing', 'before', 'after', 'list', 'indent', 'clear']).describe('書式の種類'), value: z.union([z.string(), z.number()]).optional().describe('設定値') })
                .action('set_range', t.setRange, 'テキスト内の文字範囲 (0 始まり offset) を選択する。以後の set_format はこの範囲の文字だけに適用される。省略で範囲解除', { id: eid, start: z.number().optional().describe('開始 offset'), end: z.number().optional().describe('終了 offset (排他)') })
                .action('insert_link', t.insertLink, 'テキストへリンクを設定する (テキスト以外のアイテムは href を設定)。url 空文字で解除', { id: eid, url: z.string().describe('リンク URL'), text: z.string().optional().describe('リンクのテキスト') })
                .action('insert_text', t.insertText, 'テキストのカーソル位置 (editor 非表示時は末尾) に文字列を挿入する (絵文字ボタン相当)', { id: eid, text: z.string().describe('挿入する文字列') })
                .action('add_color', ({ name, value }: { name?: string; value: string }, ai: any) => ((ai.colors = [...(ai.colors ?? []), { name: name || value, value }]), `color added: ${value}`), 'カスタムの色をカラーパレットへ追加する', { name: z.string().optional().describe('色の名前'), value: z.string().describe('hex カラー (#rrggbb)') })
                .action('set_element_image', ({ id, src }: { id?: string; src: string }, ai: any) => b.retarget(id, 'image', (tg) => (ai.tx(() => ((ai[tg.path] = { ...tg.value, src }), (ai.formatMenu = ''), m.touch())), src === '' ? 'image removed' : 'image set')), '画像アイテムの画像 (URL / dataURL) を差し替える。空文字でプレースホルダに戻す', { id: eid, src: z.string().describe('画像 URL') })
                .client('upload_element_image', 'ユーザーのブラウザでファイル選択を開き、画像アイテムの画像をアップロードする', { id: eid })
                .action('add_text', ({ text, id }: { text?: string; id?: string } = {}) => (m.taken(id) ? `exists: ${id}` : s.addItemSection({ kind: 'text', text: text ?? '' }, id ? { id } : {})), 'テキストをアクティブなセクションの下に挿入する (縦並び選択中はその中へ)。結果にアイテムの key が返る', { text: z.string().optional().describe('本文'), id: nid })
                .action('add_image', ({ src, caption, id }: { src: string; caption?: string; id?: string }) => (m.taken(id) ? `exists: ${id}` : s.addItemSection({ kind: 'image', src, height: 360, ...(caption ? { caption } : {}) }, id ? { id } : {})), '画像をアクティブなセクションの下に挿入する。結果にアイテムの key が返る', { src: z.string().describe('画像 URL / dataURL'), caption: z.string().optional().describe('キャプション'), id: nid })
                .action('add_block', b.addBlock, 'コンテンツ ブロック (アイテム配置テンプレート) をアクティブなセクションの下に挿入する。結果に生成した全アイテムの key 一覧が返る', { variant: z.enum(['img-text', 'imgs-text', 'side-large', 'cols3', 'pairs', 'row4']).describe('レイアウト'), id: nid })
                .action('add_group', (input: any) => b.addGroup(input ?? {}), '縦並びグループを挿入する。見出しと標準テキストの 2 アイテム入りで生成される。縦並び選択中は入れ子にせずそのグループ内へ 2 アイテムを追加する', { id: nid })
                .action('add_toc', ({ id }: { id?: string } = {}) => (m.taken(id) ? `exists: ${id}` : s.addSection({ kind: 'toc', ...(id ? { id } : {}) })), '目次セクションを挿入する', { id: nid })
                .action('add_carousel', ({ srcs, id }: { srcs: string[]; id?: string }) => (m.taken(id) ? `exists: ${id}` : s.addItemSection({ kind: 'carousel', images: srcs ?? [], shown: 0, height: 360 }, id ? { id } : {})), '画像カルーセルを挿入する。結果にアイテムの key が返る', { srcs: z.array(z.string()).describe('画像 URL / dataURL の配列'), id: nid })
                .client('upload_carousel', 'ユーザーのブラウザでファイル選択 (複数可) を開き、画像カルーセルとして挿入する')
                .action(
                        'set_carousel',
                        ({ id, shown }: { id?: string; shown: number }, ai: any) =>
                                b.retarget(id, 'carousel', (tg) => {
                                        const next = Math.max(0, Math.min((tg.value.images?.length ?? 1) - 1, shown))
                                        ai[tg.path] = { ...tg.value, shown: next }
                                        return `shown: ${next}`
                                }),
                        'カルーセルの表示画像を切り替える',
                        { id: eid, shown: z.number().describe('表示する画像の index (0 始まり)') },
                )
                .action(
                        'move_carousel_image',
                        ({ id, dir }: { id?: string; dir: 'left' | 'right' }) =>
                                b.carousel(id, (v) => {
                                        const at = v.shown ?? 0
                                        const to = dir === 'left' ? at - 1 : at + 1
                                        if (to < 0 || to >= (v.images?.length ?? 0)) return 'out of range'
                                        const images = v.images.slice()
                                        ;[images[at], images[to]] = [images[to], images[at]]
                                        return { patch: { images, shown: to }, out: `moved ${dir}: ${at} -> ${to}` }
                                }),
                        'カルーセルで表示している画像の表示順を左右に 1 つ移動する',
                        { id: eid, dir: z.enum(['left', 'right']).describe('移動方向') },
                )
                .action('set_carousel_image', ({ id, src }: { id?: string; src: string }) => b.carousel(id, (v) => ({ patch: { images: (v.images ?? []).map((x: string, k: number) => (k === (v.shown ?? 0) ? src : x)) }, out: 'image replaced' })), 'カルーセルで表示している画像を差し替える', { id: eid, src: z.string().describe('画像 URL / dataURL') })
                .client('replace_carousel_image', 'ユーザーのブラウザでファイル選択を開き、カルーセルの表示中画像を置換する')
                .action(
                        'add_carousel_image',
                        ({ id, src }: { id?: string; src: string }) =>
                                b.carousel(id, (v) => {
                                        const at = (v.shown ?? 0) + 1
                                        const images = [...v.images.slice(0, at), src, ...v.images.slice(at)]
                                        return { patch: { images, shown: at }, out: `image added (${images.length} total)` }
                                }),
                        'カルーセルの表示中画像の次に画像を 1 枚追加する',
                        { id: eid, src: z.string().describe('画像 URL / dataURL') },
                )
                .client('upload_carousel_image', 'ユーザーのブラウザでファイル選択を開き、カルーセルへ画像を 1 枚追加する')
                .action(
                        'remove_carousel_image',
                        ({ id }: { id?: string } = {}) =>
                                b.carousel(id, (v) => {
                                        const images = (v.images ?? []).filter((_: string, k: number) => k !== (v.shown ?? 0))
                                        if (images.length === 0) return e.removeElement({ id })
                                        return { patch: { images, shown: Math.min(v.shown ?? 0, images.length - 1) }, out: `image removed (${images.length} left)` }
                                }),
                        'カルーセルから表示している画像を削除する。最後の 1 枚ならカルーセルごと削除される',
                        { id: eid },
                )
                .action('add_button', ({ text, id }: { text?: string; id?: string } = {}) => (m.taken(id) ? `exists: ${id}` : s.addItemSection({ kind: 'button', text: text ?? 'ボタン', btn: 'fill' }, id ? { id } : {})), 'ボタンを挿入する。本文は set_text、insert_link でリンク先、set_button で様式を変更する', { text: z.string().optional().describe('ボタンのラベル'), id: nid })
                .action(
                        'set_button',
                        ({ id, btn }: { id?: string; btn: 'fill' | 'outline' | 'text' }, ai: any) => {
                                const tg = m.target(id)
                                const kind = tg?.value?.kind
                                if (!tg || (kind !== 'button' && kind !== 'social')) return 'no button selected'
                                ai.tx(() => ((ai[tg.path] = { ...tg.value, btn }), (ai.formatMenu = '')))
                                return `btn: ${btn}`
                        },
                        'ボタン/ソーシャル リンクの様式を切り替える (塗りつぶし=fill / アウトライン=outline / テキスト=text)',
                        { id: eid, btn: z.enum(['fill', 'outline', 'text']).describe('様式') },
                )
                .action('add_social', ({ url, id }: { url?: string; id?: string } = {}) => (m.taken(id) ? `exists: ${id}` : s.addItemSection({ kind: 'social', text: '', href: url ?? '', btn: 'fill', scale: '中', shape: 'circle', tone: 'brand' }, id ? { id } : {})), 'ソーシャル リンク ボタンを挿入する', { url: z.string().optional().describe('SNS の URL'), id: nid })
                .action(
                        'set_social',
                        ({ id, ...input }: { id?: string; scale?: string; shape?: string; tone?: string }, ai: any) =>
                                b.retarget(id, 'social', (tg) => {
                                        const next = { ...tg.value, ...Object.fromEntries(Object.entries(input).filter(([, v]) => v !== undefined)) }
                                        ai.tx(() => ((ai[tg.path] = next), (ai.formatMenu = '')))
                                        return `social: ${next.scale} / ${next.shape} / ${next.tone}`
                                }),
                        'ソーシャル リンクの 大きさ/形状/色 を設定する',
                        { id: eid, scale: z.enum(['大', '中', '小']).optional().describe('大きさ'), shape: z.enum(['none', 'circle', 'square']).optional().describe('形状'), tone: z.enum(['brand', 'black', 'white', 'gray']).optional().describe('色') },
                )
                .action('add_divider', ({ id }: { id?: string } = {}) => (m.taken(id) ? `exists: ${id}` : s.addSection({ kind: 'divider', ...(id ? { id } : {}) })), '分割線セクションをアクティブなセクションの下に挿入する', { id: nid })
                .action('add_spacer', ({ id }: { id?: string } = {}) => (m.taken(id) ? `exists: ${id}` : s.addItemSection({ kind: 'spacer', height: 60 }, id ? { id } : {})), 'スペーサーを挿入する。set_size で大きさを変更できる', { id: nid })
                .action('add_embed', ({ url, code, id }: { url?: string; code?: string; id?: string }) => (m.taken(id) ? `exists: ${id}` : !url && !code ? 'nothing to insert' : s.addSection({ kind: 'embed', url: url ?? '', code: code ?? '', ...(id ? { id } : {}) })), 'URL または埋め込みコードで埋め込みセクションを挿入する', { url: z.string().optional().describe('URL'), code: z.string().optional().describe('iframe などの埋め込みコード'), id: nid })
                .action('add_widget', ({ widget, id }: { widget: string; id?: string }) => (m.taken(id) ? `exists: ${id}` : s.addSection({ kind: 'widget', widget, ...(id ? { id } : {}) })), 'iframe 系ウィジェット セクションを挿入する。挿入後に insert_link で URL を設定すると iframe 表示になる', { widget: z.enum(['YouTube', 'カレンダー', '地図', 'ドキュメント', 'スライド', 'スプレッドシート', 'フォーム', 'グラフ']).describe('ウィジェット名'), id: nid })
                .action('add_item', ({ item, id }: { item: any; id?: string }) => (m.taken(id) ? `exists: ${id}` : s.addItemSection(item, id ? { id } : {})), '任意の kind のアイテム (table / chart / field など service 固有の item) をアクティブなセクションの下に挿入する。結果にアイテムの key が返る', { item: z.record(z.string(), z.any()).describe('アイテムの初期値 ({ kind, ... })'), id: nid })
                .action('set_item', t.setItem, 'アイテムの任意の属性を部分更新する (table / chart / field の設定変更)', { id: eid, patch: z.record(z.string(), z.any()).describe('更新する属性') })
                .action('add_table', (input: any) => i.addTable(input ?? {}), '表アイテム (rows × cols の静的な表。cell は set_table_cell で編集) をアクティブなセクションの下に挿入する', { rows: z.number().optional().describe('行数 (既定 3)'), cols: z.number().optional().describe('列数 (既定 3)'), id: nid })
                .action('set_table_cell', i.setCell, '表アイテムの 1 cell の文字列を設定する', { id: eid, row: z.number().describe('行 (0 始まり)'), col: z.number().describe('列 (0 始まり)'), value: z.string().describe('値') })
                .action('table_rows', i.tableRows, '表アイテムの行を追加 / 削除する', { id: eid, delta: z.number().describe('+1 で末尾に行追加、-1 で末尾の行削除') })
                .action('table_cols', i.tableCols, '表アイテムの列を追加 / 削除する', { id: eid, delta: z.number().describe('+1 で末尾に列追加、-1 で末尾の列削除') })
                .action('set_alt', ({ id, alt }: { id?: string; alt: string }, ai: any) => b.retarget(id, 'image', (tg) => (ai.tx(() => ((ai[tg.path] = { ...tg.value, alt }), (ai.formatMenu = ''))), `alt: ${alt}`)), '画像アイテムの代替テキスト (alt) を設定する', { id: eid, alt: z.string().describe('代替テキスト') })
                .action('add_caption', (input: any) => b.addCaption(input ?? {}), '画像に説明を追加する。画像が縦並びグループの外なら 1 層グループで包み、画像の次に標準テキストのアイテムを追加する', { id: eid })
                .action('toggle_open', ({ id }: { id?: string } = {}, ai: any) => b.retarget(id, 'group', (tg) => ((ai[tg.path] = { ...tg.value, closed: !tg.value.closed }), tg.value.closed ? 'opened' : 'closed')), '縦並びグループの開閉 (折りたたみ可能 on のときの toggle) を切り替える', { id: z.string().optional().describe('グループのアイテム key。省略時は選択中') })
                .action('set_theme', ({ id }: { id: string }, ai: any) => ((ai.theme = id), `theme: ${id}`), 'file 全体のテーマを切り替える (simple / aristotle / diplomat)', { id: z.string().describe('テーマ id') })
                .action('set_swatch', ({ color }: { color: string }, ai: any) => ((ai.swatch = color), `swatch: ${color}`), 'テーマ色を切り替える', { color: z.string().describe('テーマ色 hex') })
                .action('set_font', ({ font }: { font: string }, ai: any) => ((ai.font = font), `font: ${font}`), 'テーマのフォント スタイルを設定する', { font: z.enum(['デフォルト', 'クラシック', 'モダン']).describe('フォント スタイル') })
}
