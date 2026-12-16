// Generates the distributable Sea Glass CSS from the templates + theme data.
// Runs before dev/build so the site and the downloads are always in sync.

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { THEMES, slotVars } from '../src/data/themes.mjs'

const root = new URL('../', import.meta.url)
const read = (p) => readFile(new URL(p, root), 'utf8')
const write = (p, c) => writeFile(new URL(p, root), c)

const template = await read('src/styles/sea-glass.template.css')

const blocks = THEMES.map((theme, i) => {
  const selector = i === 0 ? `:root,\n[data-theme="${theme.id}"]` : `[data-theme="${theme.id}"]`
  return `/* ${theme.name} — ${theme.note} */\n${selector} {\n  --sg-page: ${theme.bg};\n  --sg-warm: ${theme.warm};\n  --sg-handle: ${theme.handle};\n${slotVars(theme)}\n}`
}).join('\n\n')

const banner = `/*! Sea Glass UI v1.0.0 — MIT License — https://github.com/danielsolo707/sea-glass-ui
 *  Tumbled pastel glass in pure CSS. No images, no dependencies, no build required.
 *  Drop this file in, add class="sg", choose a pigment with .sg--mint, done.
 */\n\n`

if (!template.includes('/* @@THEMES@@ */')) {
  throw new Error('Theme placeholder missing from sea-glass.template.css')
}

const css = banner + template.replace('/* @@THEMES@@ */', blocks) + '\n'

const minify = (source) =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim()

await mkdir(new URL('public/', root), { recursive: true })
await write('src/styles/sea-glass.generated.css', css)
await write('public/sea-glass.css', css)
await write('public/sea-glass.min.css', minify(css))

// Component recipes: the fifteen .g-* recipes, single source of truth for site + distribution.
const componentsTemplate = await read('src/styles/sea-glass.components.template.css')
const componentsBanner = `/*! Sea Glass UI v1.0.0 — components — MIT License — https://github.com/danielsolo707/sea-glass-ui
 *  Fifteen component recipes for sea-glass.css. No images, no dependencies.
 */\n\n`
const componentsCss = componentsBanner + componentsTemplate + '\n'

await write('src/styles/sea-glass.components.generated.css', componentsCss)
await write('public/sea-glass-components.css', componentsCss)
await write('public/sea-glass-components.min.css', minify(componentsCss))

const kb = (value) => `${(Buffer.byteLength(value, 'utf8') / 1024).toFixed(1)} KB`
console.log(
  `sea-glass.css → ${kb(css)} (min ${kb(minify(css))}) · ${THEMES.length} themes · ${THEMES.length * 12 * 3} color tokens\n` +
    `sea-glass-components.css → ${kb(componentsCss)} (min ${kb(minify(componentsCss))})`,
)
