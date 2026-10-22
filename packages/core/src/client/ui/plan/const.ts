export const HOUR = 48
export const colors = ['#4185f4', '#33a854', '#a142f4', '#fbbc04', '#ea4335', '#f06292', '#8b8b8b']
export const viewMenu = [
        { id: 'day', label: '一日' },
        { id: 'week', label: '一週間' },
        { id: 'month', label: '一ヶ月' },
]
export const todayLabel = 'Today'
export const moreLabel = (n: number) => `他 ${n} 件`
export const hueOf = (e: { color?: string; name: string; id: string }) => e.color ?? colors[(e.name.length + e.id.charCodeAt(0)) % colors.length]
