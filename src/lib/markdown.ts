import type { Block, DocPage } from '../data/docs'
import type { ComponentDoc } from '../data/components'
import { absolute } from './url'

function linkTargets(text: string): string {
  return text.replace(/\]\((\/[^)\s]+)\)/g, (_, href: string) => `](${absolute(href)})`)
}

export function blockToMarkdown(block: Block): string {
  switch (block.t) {
    case 'p':
      return linkTargets(block.text)
    case 'h2':
      return `## ${block.text}`
    case 'h3':
      return `### ${block.text}`
    case 'ul':
      return block.items.map((item) => `- ${linkTargets(item)}`).join('\n')
    case 'ol':
      return block.items.map((item, index) => `${index + 1}. ${linkTargets(item)}`).join('\n')
    case 'quote':
      return `> ${block.text}${block.cite ? `\n> — ${block.cite}` : ''}`
    case 'code':
      return `\`\`\`${block.lang}${block.title ? ` title="${block.title}"` : ''}\n${block.code}\n\`\`\``
    case 'callout':
      return `> **${block.title ?? block.tone}** — ${linkTargets(block.text)}`
    case 'table':
      return [
        `| ${block.head.join(' | ')} |`,
        `| ${block.head.map(() => '---').join(' | ')} |`,
        ...block.rows.map((row) => `| ${row.map((cell) => cell.replace(/\|/g, '\\|')).join(' | ')} |`),
      ].join('\n')
    case 'demo':
      return `> Live demo: ${block.name}${block.caption ? ` — ${block.caption}` : ''}. See ${absolute('/components/')}.`
    case 'dl':
      return block.items.map(([term, value]) => `- **${term}** — ${value}`).join('\n')
    default:
      return ''
  }
}

export function docToMarkdown(doc: DocPage): string {
  return [
    `# ${doc.title}`,
    '',
    doc.description,
    '',
    ...doc.blocks.map(blockToMarkdown),
    '',
    '---',
    `Source: ${absolute(`/docs/${doc.slug}/`)}`,
  ].join('\n\n')
}

export function componentToMarkdown(component: ComponentDoc): string {
  const sections = [
    `# ${component.name}`,
    component.tagline,
    component.description,
    `**Category:** ${component.category} · **Since:** ${component.since}`,
    '## Usage',
    ...component.usage.map((item) => `- ${item}`),
    '## Avoid',
    ...component.avoid.map((item) => `- ${item}`),
    '## Anatomy',
    ...component.anatomy.map(([term, value]) => `- **${term}** — ${value}`),
    '## Behavior',
    ...component.behavior.map((item) => `- ${item}`),
    '## Accessibility',
    ...component.accessibility.map((item) => `- ${item}`),
    '## API',
    `| Name | Type | Default | Description |`,
    `| --- | --- | --- | --- |`,
    ...component.props.map(
      (prop) => `| ${prop.name} | ${prop.type.replace(/\|/g, '\\|')} | ${prop.default} | ${prop.description} |`,
    ),
    '## Code',
    ...component.snippets.flatMap((snippet) => [
      `### ${snippet.title ?? snippet.lang}`,
      `\`\`\`${snippet.lang}\n${snippet.code}\n\`\`\``,
    ]),
    '## Related',
    ...component.related.map((slug) => `- [${slug}](${absolute(`/components/${slug}/`)})`),
    '',
    '---',
    `Source: ${absolute(`/components/${component.slug}/`)}`,
  ]

  return sections.join('\n\n')
}
