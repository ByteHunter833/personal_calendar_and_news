import { it, expect } from 'vitest'
import { feeds, loadNews, parseFeed } from './news.mjs'
const xml =
  '<rss><channel><item><title><![CDATA[Кино & театр]]></title><link>https://example.org/1?a=2&amp;b=3</link></item><item><title>Тест</title><link>javascript:alert(1)</link></item></channel></rss>'
it('разбирает CDATA и ссылки, исключает небезопасные URL', () => {
  const items = parseFeed(xml, feeds[2])
  expect(items).toHaveLength(1)
  expect(items[0]).toMatchObject({
    title: 'Кино & театр',
    topic: 'Культура',
    link: 'https://example.org/1?a=2&b=3',
  })
})
it('при сбое одного источника возвращает доступные новости без повторов', async () => {
  const result = await loadNews(async (url) =>
    url === feeds[0].url ? new Response('error', { status: 502 }) : new Response(xml),
  )
  expect(result.failed).toEqual(['Хабр'])
  expect(result.articles).toHaveLength(1)
})
it('различает пустой канал, ошибку сети и неправильный XML', async () => {
  expect(parseFeed('<rss><channel/></rss>', feeds[0])).toEqual([])
  expect(() => parseFeed('<html/>', feeds[0])).toThrow()
  expect(() => parseFeed('<rss><channel>', feeds[0])).toThrow()
  const failed = await loadNews(async () => {
    throw new Error()
  })
  expect(failed.failed).toHaveLength(feeds.length)
})
