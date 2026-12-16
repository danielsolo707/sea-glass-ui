import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

const SITE = process.env.SITE_URL || 'https://danielsolo707.github.io'
const BASE = process.env.BASE_PATH || '/sea-glass-ui/'

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  output: 'static',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/search-index') && !page.includes('/registry'),
    }),
  ],
  vite: {
    build: {
      cssMinify: 'lightningcss',
    },
  },
})
