import type { APIRoute } from 'astro'
import { DOCS } from '../data/docs'
import { COMPONENTS } from '../data/components'
import { CHANGELOG, ROADMAP, SITE } from '../data/site'
import { THEMES, SLOTS } from '../data/themes.mjs'
import { componentToMarkdown, docToMarkdown } from '../lib/markdown'
import { absolute } from '../lib/url'

const labels: Record<string, string> = {
  blue: 'Blue',
  green: 'Green',
  greenSoft: 'Green soft',
  mint: 'Mint',
  mintTrack: 'Mint track',
  magenta: 'Magenta',
  card: 'Card',
  coral: 'Coral',
  teal: 'Teal',
  amber: 'Amber',
  gray: 'Gray',
  white: 'White',
}

const header = `# ${SITE.name} — complete documentation

> ${SITE.description}

Version ${SITE.version} · ${SITE.license} · ${SITE.cssSize} of CSS · zero runtime dependencies.

This file is the whole system in one place: the handbook, all twelve component
contracts, every theme token, the release notes and the roadmap. It is generated
from the same data as the website.

- Site: ${SITE.url}
- Repository: ${SITE.repo}
- Compact index: ${absolute('/llms.txt')}
- Implementation spec: ${absolute('/SKILL.md')}
- Registry: ${absolute('/registry.json')}

## Table of contents

${DOCS.map((doc) => `- [${doc.title}](#${doc.slug}) — ${doc.description}`).join('\n')}

${COMPONENTS.map((component) => `- [${component.name}](#component-${component.slug}) — ${component.tagline}`).join('\n')}

- [Themes and tokens](#themes-and-tokens)
- [Changelog](#changelog)
- [Roadmap](#roadmap)
`

const themeSection = `# Themes and tokens

Three distinct rooms ship in \`sea-glass.css\` (Sea, Dune, Mineral). Each theme has three room colours and twelve
semantic slots, each with a gradient start, a gradient end and an ink colour.
The ink is measured against both stops.

${THEMES.map((theme) => {
  const rows = SLOTS.map((slot) => {
    const [a, b, ink] = theme.slots[slot]
    return `| ${labels[slot]} | \`${a}\` | \`${b}\` | \`${ink}\` |`
  })
  return `## ${theme.name} — \`data-theme="${theme.id}"\`

${theme.note}

- Page: \`${theme.bg}\`
- Warm wash: \`${theme.warm}\`
- Slider handle: \`${theme.handle}\`

| Slot | Start | End | Ink |
| --- | --- | --- | --- |
${rows.join('\n')}
`
}).join('\n')}
`

const changelogSection = `# Changelog

${CHANGELOG.map((release) => `## ${release.version} — ${release.title} (${release.date})

${release.summary}

### Added

${release.added.map((item) => `- ${item}`).join('\n')}

### Changed

${release.changed.map((item) => `- ${item}`).join('\n')}

### Fixed

${release.fixed.map((item) => `- ${item}`).join('\n')}
`).join('\n')}

# Roadmap

${ROADMAP.map((item, index) => `${index + 1}. ${item}`).join('\n')}
`

const body = [
  header,
  ...DOCS.map((doc) => `\n\n---\n\n# ${doc.slug}\n\n${docToMarkdown(doc)}`),
  ...COMPONENTS.map(
    (component) => `\n\n---\n\n# Component: ${component.name}\n\n${componentToMarkdown(component)}`,
  ),
  `\n\n---\n\n${themeSection}`,
  `\n\n---\n\n${changelogSection}`,
  `\n\n---\n\nGenerated ${SITE.updated} from the Sea Glass source. MIT licensed.`,
].join('\n')

export const GET: APIRoute = () =>
  new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
