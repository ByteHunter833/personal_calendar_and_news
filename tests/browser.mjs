import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const screenshots = 'docs/screenshots'
const chrome =
  process.env.CHROME_PATH ||
  (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined)
const browser = await chromium.launch({ executablePath: chrome })
let server
try {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
  await mkdir(screenshots, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, locale: 'ru-RU' })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => button(name).click()
  const topTopic = () => page.locator('article .tag').first().innerText()
  const snap = async (name, fullPage = true) => {
    await page.evaluate(async () => {
      window.scrollTo(0, 0)
      await Promise.all(Array.from(document.images, (img) => img.decode()))
    })
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
      'Горизонтальная прокрутка',
    )
    await page.screenshot({
      path: screenshots + '/' + name + '.png',
      fullPage,
      animations: 'disabled',
    })
  }
  // Используем предсказуемую ошибку сети для входа в тестовый режим.
  await page.route('**/api/news', (route) =>
    route.fulfill({
      status: 503,
      json: { articles: [], failed: ['Хабр', 'N + 1', 'Лента.ру', 'Коммерсантъ'] },
    }),
  )
  await page.goto(server.resolvedUrls.local[0])
  await click('Открыть тестовый режим')
  await click('Мой профиль')
  await page.getByLabel('Дата рождения').fill('2099-12-01')
  await click('Сохранить профиль')
  await page.getByText('Дата рождения не может быть в будущем.').waitFor()
  await page.getByLabel('Дата рождения').fill('2000-03-10')
  await click('Наука')
  await click('Сохранить профиль')
  assert.equal(await topTopic(), 'Наука')
  for (const title of ['Прогулка в парке', 'Чтение 20 минут', 'Зарядка']) {
    await click('Добавить привычку')
    await page.getByLabel('Название').fill(title)
    await click('Добавить')
  }
  await click('Зарядка')
  await click('Следующий день')
  assert.equal(await button('Зарядка').getAttribute('aria-pressed'), 'false')
  await click('Предыдущий день')
  await page.reload()
  assert.equal(await button('Зарядка').getAttribute('aria-pressed'), 'true')
  await click('Изменить интересы')
  await click('Наука')
  await click('Технологии')
  await click('Сохранить профиль')
  assert.equal(await topTopic(), 'Технологии')
  await snap('wide')
  await button('Неинтересно').first().click()
  assert.equal(await topTopic(), 'Общество')
  await page.reload()
  assert.equal(await topTopic(), 'Общество')
  await click('Настроить подборку')
  await snap('adaptation', false)
  await click('Сбросить адаптацию')
  assert.equal(await topTopic(), 'Технологии')
  await page.locator('.moon').click()
  assert.equal(await page.locator('dialog h3').innerText(), 'Рыбы')
  await click('Закрыть')
  for (const selector of ['.tarot', '.dice']) {
    await page.locator(selector).click()
    assert.equal(await page.locator('dialog h3').count(), 0)
    await page.locator('dialog .primary').click()
    await page.locator('dialog h3').waitFor()
    await click('Закрыть')
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await snap('mobile')
  await click('Мой профиль')
  await snap('profile', false)
  assert.deepEqual(errors, [])
  console.log('Сценарий пройден, скриншоты в ' + screenshots)
} finally {
  await server?.close()
  await browser.close()
}
