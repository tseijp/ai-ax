import { z } from 'zod'
import { SHELL } from '../../../const'
import { mirror, owner, path, trash, tree, usage } from './model'
import { filterFiles, openFolder, redo, searchFiles, selectFile, setDisplay, setMode, setShellMenu, toggleBand, toggleBar, togglePin, toggleTree, undo } from './state'
import { shell } from './ui/shell'
import type { Ai } from 'ai-ax'
import type { DriveActions, DriveState } from './types'
export type { DriveActions, DriveState, Entry, Storage } from './types'
export type { Shell } from './ui/shell'
export type { ChipDef, Expand, Intent, Kind, NavLink, SearchBox, ShellInput, ShellSpec, ViewSwitch } from './ui/types'
const id = z.string().describe('ファイル id (R2 の full path)')
const parent = z.string().optional().describe('ディレクトリの full path。省略時はホームの表示中ディレクトリ、それ以外の mode では root')
const state: DriveState = { mode: '', folder: '', file: '', bar: true, band: true, expand: Object.values(tree), shellMenu: '', storage: usage(0), display: 'list', filters: {}, query: '', picked: '' }
const actions = <T extends object>(a: Ai<T>): Ai<T & DriveActions> =>
        (a as any)
                .client('sync_files', 'R2 ストレージの一覧を tree へ同期し、ファイル一覧と STORAGE 使用量を実データで更新する')
                .client('move_file', 'ファイルまたはフォルダを別ディレクトリへ移動する (drag drop 相当)。R2 の実データと tree の両方を移動する', { id, dir: z.string().describe('移動先ディレクトリの full path。空文字で root') })
                .client('remove_file', 'ファイルをゴミ箱へ移動する。ゴミ箱内のファイルは完全に削除する', { id })
                .client('restore_file', 'ゴミ箱のファイルを元の場所へ復元する', { id: z.string().describe('ゴミ箱内のファイル id (.trash/ で始まる)') })
                .client('rename_file', 'ファイルの名前を変更する', { id, name: z.string().describe('新しい名前') })
                .client('empty_trash', 'ゴミ箱内の全アイテムを完全に削除して容量を解放する')
                .client('open_entry', 'ユーザーのブラウザでファイルを新しいタブで開く。service のファイルは subdomain をその service に変えた同一 path の editor を開く。folder は開けない', { id })
                .client('create_file', '新規ファイルまたはフォルダを作成する (kind: folder / pdf / mp4 / jpg / xlsx / service id)。service file には site id が発行される', { kind: z.string().describe('種別'), name: z.string().optional().describe('名前'), parent })
                .client('new_file', 'この service の新しい file を parent に作成し、同じタブでその編集表示 mode へ移動する。then を渡すと移動後に action を 1 回実行する', { name: z.string().optional().describe('名前。省略時は 無題の{名詞}'), parent, then: z.string().optional().describe('移動後に実行する action 名'), input: z.record(z.string(), z.any()).optional().describe('then の入力') })
                .client('upload_file', 'ユーザーのブラウザでファイルピッカーを開き、選択したファイルを parent ディレクトリへ追加する', { parent })
                .client('upload_folder', 'ユーザーのブラウザでフォルダピッカーを開き、選択したフォルダ全体を構造ごと parent ディレクトリへ追加する。結果に作成された folder の path が返る', { parent })
                .client('download_file', 'ユーザーのブラウザでファイルをダウンロードする。フォルダ id は配下のファイルを順に、空文字はドライブ全体をダウンロードする', { id: z.string().describe('ファイルまたはフォルダ id。空文字でドライブ全体') })
                .client('open_url', 'ユーザーのブラウザで url を新しいタブに開く', { url: z.string().describe('開く URL') })
                .client('send_chat', 'AI (Claude) へ prompt を送信して画面を操作させる。返答は AI chat UI へ streaming される', { prompt: z.string().describe('AI への指示文') })
                .action('toggle_pin', togglePin, 'ファイルのピン留めをトグルする。ピン留めした file は表示中ディレクトリの suggest カードに優先表示される', { id })
                .action('set_mode', setMode, 'left bar で選ぶ main の表示 mode を切り替える。空文字 = ホーム (root)、service id = その service の file 一覧、他に recent / trash / storage / settings / help / shortcuts。URL は /?q={mode} に同期する', { mode: z.string().describe('表示 mode') })
                .action('open_folder', openFolder, '指定 path のディレクトリ表示 mode にする (URL /A/B/C/ と同期)。空文字で root へ戻る', { path: z.string().describe('ディレクトリの full path。空文字で root') })
                .action('select_file', selectFile, 'file 一覧の表示 mode でファイルを選択し、その所在を main header のパンくずに表示する。空文字で解除', { id })
                .action('set_display', setDisplay, 'ファイル一覧を list (行) / item (カード) に切り替える', { display: z.enum(['list', 'item']).describe('表示形') })
                .action('filter_files', filterFiles, 'ファイル一覧の絞り込み chip (kind = 種類 / user = ユーザー (mine / others) / updated = 最終更新 (today / week / month / year / last-year) / ext = 拡張子) の値を設定する。空文字で解除', { chip: z.enum(['kind', 'user', 'updated', 'ext']).describe('chip id'), value: z.string().describe('絞り込み値') })
                .action('search_files', searchFiles, '検索欄のクエリでファイル一覧を名前の部分一致で絞り込む。空文字で解除', { query: z.string().describe('検索文字列') })
                .action('toggle_tree', toggleTree, 'left bar の tree の展開 / 折りたたみをトグルする', { path: z.string().describe("展開対象。ディレクトリの full path、'.home' (ディレクトリ tree 全体)、'.files' (service file 一覧)、'.open' (開いている file の中身) のいずれか") })
                .action('toggle_bar', toggleBar, 'left bar の表示 / 非表示 (Minimize UI) をトグルする')
                .action('toggle_band', toggleBand, 'テンプレート (作成カード列) の表示 / 非表示をトグルする')
                .action('set_shell_menu', setShellMenu, 'shell の popup menu を開閉する。空文字で閉じる', { id: z.string().describe('menu id') })
                .action('undo', undo, '直前の操作を元に戻す (yjs UndoManager。R2 実データは戻らない)')
                .action('redo', redo, '最後に元に戻した操作をやり直す')
export const drive = { state, ui: SHELL, actions, mirror, usage, trash, owner, tree, path, shell }
