import { readFileSync, writeFileSync } from 'node:fs'

function read(path) {
  return readFileSync('dist' + path, 'utf8')
}

const page = read('/index.html')
const js = page.match(/<script [^>]*src="([^"]+)"><\/script>/)
const css = page.match(/<link rel="stylesheet" [^>]*href="([^"]+)">/)
if (!js || !css) throw new Error('Не найдены файлы сборки')
let html = page
  .replace('<html ', '<html data-offline ')
  .replace(js[0], '')
  .replace(css[0], () => '<style>' + read(css[1]) + '</style>')
  .replace(
    '</body>',
    () => '<script>' + read(js[1]).replaceAll('</script', '<\\/script') + '</script></body>',
  )
for (const name of ['orbita', 'valley', 'tarot', 'moon', 'dice']) {
  const path = '/' + name + '.svg'
  if (!html.includes(path)) throw new Error('Нет изображения ' + path)
  html = html.replaceAll(
    path,
    'data:image/svg+xml;base64,' + Buffer.from(read(path)).toString('base64'),
  )
}
writeFileSync('orbita-demo.html', html)
console.log('Готов файл orbita-demo.html')
