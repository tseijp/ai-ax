import type { Item } from '../atoms'
export const fieldKinds: Item[] = [
        { id: 'label', label: 'ラベル' },
        { id: 'text', label: '文字列' },
        { id: 'number', label: '数値' },
        { id: 'radio', label: 'ラジオボタン' },
        { id: 'select', label: 'ドロップダウン' },
        { id: 'multi', label: '複数選択' },
        { id: 'check', label: 'チェックボックス' },
        { id: 'date', label: '日付', top: true },
        { id: 'datetime', label: '日時' },
        { id: 'time', label: '時刻' },
        { id: 'link', label: 'リンク', top: true },
        { id: 'lookup', label: 'ルックアップ' },
        { id: 'table', label: 'テーブル' },
        { id: 'space', label: 'スペース', top: true },
        { id: 'hr', label: 'よこせん' },
        { id: 'created', label: '作成日時', top: true },
        { id: 'updated', label: '更新日時' },
]
export const fieldLabel: Record<string, string> = Object.fromEntries(fieldKinds.map((m) => [m.id, m.label]))
export const inputKinds = ['text', 'number', 'radio', 'select', 'multi', 'check', 'date', 'datetime', 'time', 'link', 'lookup', 'table']
export const metaKinds = ['created', 'updated']
export const pinnedLabel = '固定済み'
export const trashLabel = 'ゴミ箱'
export const emptyLabel = '行を追加すると、ここに表示されます'
export const noteLabel = '無題'
export const defaultTitle: Record<string, string> = { label: 'ラベル', text: '文字列', number: '数値', radio: 'ラジオボタン', select: 'ドロップダウン', multi: '複数選択', check: 'チェックボックス', date: '日付', datetime: '日時', time: '時刻', link: 'リンク', lookup: 'ルックアップ', table: 'テーブル', space: '', hr: '', created: '作成日時', updated: '更新日時' }
export const defaultOptions = ['A', 'B', 'C']
export const rowMenu = (r: { pinned?: boolean; trashed?: boolean }): Item[] =>
        r.trashed
                ? [
                          { id: 'restore', label: '復元' },
                          { id: 'purge', label: '完全に削除' },
                  ]
                : [
                          { id: 'open', label: '開く' },
                          { id: 'copy', label: 'コピーを作成' },
                          { id: 'pin', label: r.pinned ? 'ピン留めを解除' : 'ピン留めする' },
                          { id: 'remove', label: 'ゴミ箱に移動', top: true },
                  ]
export const closeLabel = '閉じる'
export const cardWidth = 264
