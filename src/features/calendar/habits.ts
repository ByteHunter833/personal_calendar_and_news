export type Habit = { id: string; title: string; dates: string[] }

export function markDay(habits: Habit[], id: string, day: string) {
  return habits.map((habit) => {
    if (habit.id !== id) return habit
    const dates = habit.dates.includes(day)
      ? habit.dates.filter((date) => date !== day)
      : [...habit.dates, day].sort()
    return { ...habit, dates }
  })
}
