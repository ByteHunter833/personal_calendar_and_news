import { it, expect } from 'vitest'
import { markDay } from './habits'
it('независимо отмечает привычки по дням и снимает только выбранную отметку', () => {
  const habits = ['a', 'b'].map((id) => ({ id, title: id, dates: [] }))
  const one = markDay(habits, 'a', '2026-12-31')
  const two = markDay(one, 'a', '2027-01-01')
  const three = markDay(two, 'b', '2027-01-01')
  const four = markDay(three, 'a', '2027-01-01')
  expect(habits[0].dates).toEqual([])
  expect(one[1].dates).toEqual([])
  expect(two[0].dates).toHaveLength(2)
  expect(four.map((h) => h.dates)).toEqual([['2026-12-31'], ['2027-01-01']])
})
