import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')
  const siteUrl = (env.VITE_SITE_URL || 'https://hoshinglee.github.io').replace(
    /\/+$/,
    '',
  )

  return {
    plugins: [
      react(),
      {
        name: 'site-metadata',
        transformIndexHtml(html) {
          return html.replaceAll('__SITE_URL__', siteUrl)
        },
      },
    ],
    build: {
      target: 'es2022',
      sourcemap: false,
    },
  }
})
