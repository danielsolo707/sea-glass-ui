import type { APIRoute } from 'astro'
import { COMPONENTS, COMPONENT_GROUPS } from '../data/components'
import { DOCS, DOC_GROUPS } from '../data/docs'
import { CHANGELOG, ROADMAP, SITE } from '../data/site'
import { THEMES, SLOTS } from '../data/themes.mjs'
import { absolute } from '../lib/url'

const registry = {
  $schema: 'https://danielsolo707.github.io/sea-glass-ui/registry.schema.json',
  name: SITE.name,
  version: SITE.version,
  license: SITE.license,
  description: SITE.description,
  homepage: SITE.url,
  repository: SITE.repo,
  updated: SITE.updated,
  prefix: 'sg',
  files: {
    material: absolute('/sea-glass.css'),
    materialMin: absolute('/sea-glass.min.css'),
    components: absolute('/sea-glass-components.css'),
    componentsMin: absolute('/sea-glass-components.min.css'),
    llms: absolute('/llms.txt'),
    llmsFull: absolute('/llms-full.txt'),
    skill: absolute('/SKILL.md'),
    searchIndex: absolute('/search-index.json'),
  },
  principles: [
    'One light source for the whole page.',
    'Pastel pigment body with dark, measured ink.',
    'Procedural frost; no image files.',
    'Damped-spring motion sampled into CSS linear().',
    'Themes are inherited custom properties.',
    'Sound is opt-in and synthesized, never autoplayed.',
  ],
  themes: THEMES.map((theme) => ({
    id: theme.id,
    name: theme.name,
    note: theme.note,
    room: { page: theme.bg, warm: theme.warm, handle: theme.handle },
    slots: Object.fromEntries(
      SLOTS.map((slot) => {
        const [a, b, ink] = theme.slots[slot]
        return [slot, { a, b, ink }]
      }),
    ),
  })),
  tokens: {
    slots: SLOTS,
    perSlot: ['a', 'b', 'i'],
    room: ['--sg-page', '--sg-warm', '--sg-handle'],
    springs: [
      { token: '--sg-spring-snap', duration: '360ms', use: 'Overlays, search height, puck settle' },
      { token: '--sg-spring-pop', duration: '580ms', use: 'Button release, chips, FAB items, toast' },
      { token: '--sg-spring-soft', duration: '480ms', use: 'Shadow depth, layout, theme fades' },
      { token: '--sg-spring-wob', duration: '640ms', use: 'Album art, playful one-shots' },
    ],
  },
  groups: {
    docs: DOC_GROUPS,
    components: COMPONENT_GROUPS,
  },
  docs: DOCS.map((doc) => ({
    slug: doc.slug,
    title: doc.title,
    navTitle: doc.navTitle,
    description: doc.description,
    section: doc.section,
    href: absolute(`/docs/${doc.slug}/`),
    markdown: absolute(`/docs/${doc.slug}.md`),
    blocks: doc.blocks.length,
  })),
  components: COMPONENTS.map((component) => ({
    slug: component.slug,
    name: component.name,
    tagline: component.tagline,
    description: component.description,
    category: component.category,
    since: component.since,
    href: absolute(`/components/${component.slug}/`),
    markdown: absolute(`/components/${component.slug}.md`),
    props: component.props,
    snippets: component.snippets,
    related: component.related,
  })),
  changelog: CHANGELOG,
  roadmap: ROADMAP,
}

export const GET: APIRoute = () =>
  new Response(JSON.stringify(registry, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'inline; filename="registry.json"',
    },
  })
