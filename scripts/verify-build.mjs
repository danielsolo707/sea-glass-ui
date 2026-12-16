// Static build verification: internal links, duplicate IDs, nested interactive
// elements, WCAG AA contrast across all themes, and machine-readable outputs.

import fs from 'node:fs'
import path from 'node:path'
import { THEMES, SLOTS, contrast } from '../src/data/themes.mjs'

const dist = path.resolve('dist')
const base = (process.env.BASE_PATH || '/sea-glass-ui').replace(/\/+$/, '')

function walk(dir) {
  let out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out = out.concat(walk(full))
    else if (entry.name.endsWith('.html')) out.push(full)
  }
  return out
}

const files = walk(dist)
const brokenLinks = []
const dupIds = []
const nestedInteractive = []

for (const file of files) {
  const rel = path.relative(dist, file)
  const html = fs.readFileSync(file, 'utf8')
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<pre[\s\S]*?<\/pre>/gi, '')
    .replace(/<code[\s\S]*?<\/code>/gi, '')

  const seen = new Set()
  for (const match of stripped.matchAll(/\bid="([^"]+)"/g)) {
    const id = match[1]
    if (seen.has(id)) dupIds.push(`${rel} -> #${id}`)
    seen.add(id)
  }

  for (const match of stripped.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)) {
    if (/<(button|input|select|textarea)\b/i.test(match[1])) {
      nestedInteractive.push(`${rel} -> interactive element inside <a>`)
    }
  }

  for (const match of stripped.matchAll(/\bhref="([^"]+)"/g)) {
    const href = match[1]
    if (
      href.startsWith('http') ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('data:')
    ) {
      continue
    }
    const clean = href.split('#')[0].split('?')[0]
    if (!clean.startsWith(base)) {
      brokenLinks.push(`${rel} -> missing base: ${href}`)
      continue
    }
    const sub = clean.slice(base.length) || '/'
    const candidates = [path.join(dist, sub), path.join(dist, sub, 'index.html')]
    if (!candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())) {
      brokenLinks.push(`${rel} -> 404: ${href}`)
    }
  }
}

const contrastFailures = []
let lowestContrast = Infinity
for (const theme of THEMES) {
  for (const slot of SLOTS) {
    const [a, b, ink] = theme.slots[slot]
    const ratio = Math.min(contrast(ink, a), contrast(ink, b))
    lowestContrast = Math.min(lowestContrast, ratio)
    if (ratio < 4.5) contrastFailures.push(`${theme.id}/${slot}: ${ratio.toFixed(2)}:1`)
  }
}

const registry = JSON.parse(fs.readFileSync(path.join(dist, 'registry.json'), 'utf8'))
const searchIndex = JSON.parse(fs.readFileSync(path.join(dist, 'search-index.json'), 'utf8'))

console.log(`Verified ${files.length} HTML pages`)
console.log(`Contrast: ${THEMES.length * SLOTS.length - contrastFailures.length}/${THEMES.length * SLOTS.length} WCAG AA (lowest ${lowestContrast.toFixed(2)}:1)`)
console.log(`Registry: ${registry.components.length} components · Search index: ${searchIndex.length} entries`)
console.log(`Broken internal links: ${brokenLinks.length}`)
console.log(`Duplicate IDs: ${dupIds.length}`)
console.log(`Nested interactive elements: ${nestedInteractive.length}`)

if (brokenLinks.length) console.error('Broken links:', brokenLinks.slice(0, 10))
if (dupIds.length) console.error('Duplicate IDs:', dupIds.slice(0, 10))
if (nestedInteractive.length) console.error('Nested interactive:', nestedInteractive.slice(0, 10))
if (contrastFailures.length) console.error('Contrast failures:', contrastFailures)

if (brokenLinks.length || dupIds.length || nestedInteractive.length || contrastFailures.length) {
  process.exit(1)
}
