// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import { App } from '../src/App'
import { dateKey, plusDays } from '../src/features/profile/dates'

let root: Root
const request = vi.fn()
const failure = { articles: [], failed: ['Хабр', 'N + 1'] }
function response(data: unknown) {
  return { json: async () => data }
}
function get(selector: string) {
  const el = document.querySelector<HTMLElement>(selector)
  if (!el) throw Error('Нет элемента ' + selector)
  return el
}
async function mount() {
  root = createRoot(get('#root'))
  await act(async () => root.render(createElement(App)))
}
async function reload() {
  await act(async () => root.unmount())
  await mount()
}
async function click(selector: string) {
  await act(async () => get(selector).click())
}
async function choose(text: string) {
  const button = [...document.querySelectorAll('button')].find((b) => b.textContent === text)
  if (!button) throw Error('Кнопка не найдена ' + text)
  await act(async () => button.click())
}
async function fill(selector: string, value: string) {
  const element = get(selector)
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  await act(async () => {
    setter.call(element, value)
    element.dispatchEvent(new Event('input', { bubbles: true }))
    element.dispatchEvent(new Event('change', { bubbles: true }))
  })
}
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  document.body.innerHTML = '<div id="root"></div>'
  localStorage.clear()
  request.mockReset().mockResolvedValue(response(failure))
  vi.stubGlobal('fetch', request)
  await mount()
})
afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

it('создаёт профиль, проверяет дату, меняет интересы и сохраняет адаптацию отдельно от RSS', async () => {
  expect(get('#news').textContent).toContain('Нет ответа')
  await choose('Открыть тестовый режим')
  await click('.profile')
  await fill('[type="date"]', '2099-01-01')
  await choose('Сохранить профиль')
  expect(get('dialog [role=alert]').textContent).toContain('в будущем')
  await fill('[type="date"]', '2000-02-12')
  await choose('Наука')
  await choose('Сохранить профиль')
  expect(get('.profile').textContent).toContain('Водолей')
  expect(get('article .tag').textContent).toBe('Наука')
  await choose('Изменить интересы')
  await choose('Наука')
  await choose('Технологии')
  await choose('Сохранить профиль')
  expect(get('article .tag').textContent).toBe('Технологии')
  await click('article button:last-child')
  expect(get('#news [role=status]').textContent).toContain('0 → -5')
  expect(get('article .tag').textContent).toBe('Общество')
  await reload()
  expect(get('article .tag').textContent).toBe('Общество')
  expect(get('.profile').textContent).toContain('Водолей')
  expect(JSON.parse(localStorage.getItem('orbita.v1')!).votes).toEqual({})
  await click('[aria-label="Настроить подборку"]')
  await choose('Сбросить адаптацию')
  await reload()
  expect(get('article .tag').textContent).toBe('Технологии')
})
it('меняет отметки и результаты для выбранного дня, сохраняет их при повторном открытии', async () => {
  await choose('Добавить привычку')
  await fill('input', 'Прогулка')
  await choose('Добавить')
  await click('.habit')
  const next = plusDays(dateKey(new Date()), 1)
  await click('[aria-label="Следующий день"]')
  expect(get('[data-day="' + next + '"]').getAttribute('aria-pressed')).toBe('true')
  expect(get('.habit').getAttribute('aria-pressed')).toBe('false')
  await click('[aria-label="Предыдущий день"]')
  await click('.moon')
  await choose('Заполнить профиль')
  await fill('[type=date]', '1990-04-20')
  await choose('Сохранить профиль')
  await click('.moon')
  expect(get('dialog h3').textContent).toBe('Телец')
  await click('dialog .icon')
  for (const key of ['tarot', 'dice']) {
    await click('.' + key)
    expect(document.querySelector('dialog h3')).toBeNull()
    await click('dialog .primary')
    expect(get('dialog h3').textContent).toBeTruthy()
    await click('dialog .primary')
    await click('dialog .icon')
  }
  const result = get('.fun-grid').textContent
  await reload()
  expect(get('.habit').getAttribute('aria-pressed')).toBe('true')
  expect(get('.fun-grid').textContent).toBe(result)
  await click('[aria-label="Следующий день"]')
  expect(get('.fun-grid').textContent).not.toBe(result)
  await choose('История')
  await click('.history .chips button')
  expect(get('.habit').getAttribute('aria-pressed')).toBe('true')
})
it('повторяет запрос, показывает пустой ответ, затем статью при частичном отказе', async () => {
  request.mockResolvedValueOnce(response({ articles: [], failed: [] }))
  await choose('Повторить')
  expect(get('#news').textContent).toContain('пока нет новостей')
  request.mockResolvedValueOnce(
    response({
      failed: ['Хабр'],
      articles: [
        {
          id: 'a',
          title: 'Заголовок',
          source: 'Тест',
          topic: 'Культура',
          link: 'https://example.org/',
          published: 0,
        },
      ],
    }),
  )
  await choose('Повторить')
  expect(get('article a').getAttribute('href')).toBe('https://example.org/')
  expect(get('.warn').textContent).toContain('Хабр')
})
it('сохраняет положительную оценку и отделяет её от примеров', async () => {
  request.mockResolvedValue(
    response({
      failed: [],
      articles: [
        {
          id: 'a',
          topic: 'Культура',
          source: 'Тест',
          title: 'Статья 1',
          published: 2,
          link: 'https://example.org/1',
        },
        {
          id: 'b',
          topic: 'Спорт',
          source: 'Тест',
          title: 'Статья 2',
          published: 1,
          link: 'https://example.org/2',
        },
      ],
    }),
  )
  await choose('Повторить')
  await click('article:last-of-type .ratings button:first-child')
  expect(get('article .tag').textContent).toBe('Спорт')
  await reload()
  expect(get('article details').textContent).toContain('Оценки темы +5')
  await click('[aria-label="Настроить подборку"]')
  await choose('Открыть тестовый режим')
  expect(get('article .tag').textContent).toBe('Наука')
  await choose('К RSS')
  expect(get('article .tag').textContent).toBe('Спорт')
})
