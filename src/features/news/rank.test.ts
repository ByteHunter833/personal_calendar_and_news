import { it, expect } from 'vitest'
import { rankNews, voteFor, weight, type Article } from './rank'

const list: Article[] = ['Наука', 'Общество', 'Наука', 'Спорт'].map((topic, i) => ({
  id: String(i),
  topic: topic as Article['topic'],
  source: 'Тест',
  title: 'Пример',
  published: i,
}))
it('учитывает возраст и интересы, разрешает ничью по времени', () => {
  expect(rankNews(list, [], null, {})[0].id).toBe('3')
  expect(rankNews(list, [], 16, {})[0].id).toBe('2')
  expect(rankNews(list, [], 21, {})[0].id).toBe('1')
  expect(rankNews(list, ['Наука'], 21, {})[0].id).toBe('2')
})
it('меняет вес всей темы и позволяет заменить или снять голос', () => {
  const up = voteFor({}, list[3], 1)
  expect(rankNews(list, ['Наука'], 21, up)[0].topic).toBe('Спорт')
  const down = voteFor(up, list[3], -1)
  expect(weight(down, 'Спорт')).toBe(-5)
  expect(voteFor(down, list[3], -1)).toEqual({})
  expect(rankNews(list, ['Наука'], 21, voteFor({}, list[0], -1)).map((a) => a.score)).toEqual([
    1, 0, -2, -2,
  ])
})
