import { DOCS } from './docs'
import { COMPONENTS } from './components'
import { url } from '../lib/url'

export type SearchItem = {
  title: string
  description: string
  group: string
  href: string
  icon: string
  keywords: string
}

const pages: SearchItem[] = [
  {
    title: 'Home',
    description: 'The material, the components and the story.',
    group: 'Pages',
    href: '/',
    icon: 'waves',
    keywords: 'overview landing start',
  },
  {
    title: 'Theme Studio',
    description: 'Edit all 36 pigment tokens and export a theme.',
    group: 'Pages',
    href: '/themes/',
    icon: 'palette',
    keywords: 'studio editor colors tokens export contrast',
  },
  {
    title: 'Component index',
    description: 'All fifteen recipes at a glance.',
    group: 'Pages',
    href: '/components/',
    icon: 'grid',
    keywords: 'gallery list components',
  },
  {
    title: 'Changelog',
    description: 'What shipped in 1.0.0 and what comes next.',
    group: 'Pages',
    href: '/changelog/',
    icon: 'clock',
    keywords: 'release version history roadmap',
  },
  {
    title: 'sea-glass.css',
    description: 'The 16.9 KB material file, ready to download.',
    group: 'Resources',
    href: '/sea-glass.css',
    icon: 'download',
    keywords: 'css download stylesheet material',
  },
  {
    title: 'sea-glass-components.css',
    description: 'Fifteen component recipes on top of the material.',
    group: 'Resources',
    href: '/sea-glass-components.css',
    icon: 'package',
    keywords: 'css download components recipes',
  },
  {
    title: 'registry.json',
    description: 'Machine-readable index of the system.',
    group: 'Resources',
    href: '/registry.json',
    icon: 'code',
    keywords: 'json registry machine agents',
  },
  {
    title: 'llms.txt',
    description: 'The compact AI entry point.',
    group: 'Resources',
    href: '/llms.txt',
    icon: 'sparkles',
    keywords: 'ai agents llm context prompt',
  },
  {
    title: 'SKILL.md',
    description: 'The full implementation specification for agents.',
    group: 'Resources',
    href: '/SKILL.md',
    icon: 'book',
    keywords: 'skill agent spec guide implementation',
  },
]

export const SEARCH_ITEMS: SearchItem[] = [
  ...pages.map((page) => ({ ...page, href: url(page.href) })),
  ...DOCS.map((doc) => ({
    title: doc.navTitle,
    description: doc.description,
    group: 'Documentation',
    href: url(`/docs/${doc.slug}/`),
    icon: 'book',
    keywords: `${doc.section} ${doc.blocks
      .map((block) => (block.t === 'h2' || block.t === 'h3' ? block.text : block.t === 'p' ? block.text.slice(0, 90) : ''))
      .join(' ')
      .slice(0, 400)}`,
  })),
  ...COMPONENTS.map((component) => ({
    title: component.name,
    description: component.tagline,
    group: 'Components',
    href: url(`/components/${component.slug}/`),
    icon: 'layers',
    keywords: `${component.category} ${component.description.slice(0, 160)} ${component.props
      .map((prop) => prop.name)
      .join(' ')}`,
  })),
]
