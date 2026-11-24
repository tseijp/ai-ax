import type { Command, Habit } from '@ai-ax/client-ui-chat-share'

const _score = (habits: Habit[], name: string, part: number, last: string) => habits.reduce((sum, habit) => (habit.name === name ? sum + habit.count * (habit.part === part ? 2 : 1) * (habit.after === last ? 2 : 1) : sum), 0)

export const partOf = (now: number) => Math.floor(new Date(now).getHours() / 6)

export const noted = (habits: Habit[], name: string, part: number, after: string): Habit[] => {
        const isHit = (habit: Habit) => habit.name === name && habit.part === part && habit.after === after
        if (habits.some(isHit)) return habits.map((habit) => (isHit(habit) ? { ...habit, count: habit.count + 1 } : habit))
        return [...habits, { name, part, after, count: 1 }]
}

export const ordered = (deck: Command[], habits: Habit[], part: number, last: string): Command[] => [...deck].sort((left, right) => _score(habits, right.name, part, last) - _score(habits, left.name, part, last))
