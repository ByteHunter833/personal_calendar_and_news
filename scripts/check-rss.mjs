import { feeds, loadNews } from '../server/news.mjs'

const { articles, failed } = await loadNews()
for (const feed of feeds) {
  const items = articles.filter((a) => a.source === feed.name)
  console.log(
    feed.name,
    failed.includes(feed.name) ? '— недоступен' : '— получено статей: ' + items.length,
  )
  if (items.length) console.log(items[0].title, items[0].link)
}
if (!articles.length) process.exitCode = 1
