import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import { newsHandler } from './server/news.mjs'

function attachNews(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/news', newsHandler)
}

export default defineConfig({
  plugins: [
    react(),
    { name: 'news-api', configureServer: attachNews, configurePreviewServer: attachNews },
  ],
})
