import { url } from './url'

const escape = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/**
 * A deliberately small inline Markdown renderer.
 * It supports code spans, bold, links and line breaks — the only syntax the
 * documentation data actually uses. Links that start with "/" are rewritten
 * through the base-path helper so the same text works on Pages and locally.
 */
export function inline(text: string): string {
  const code: string[] = []
  let out = escape(text)

  out = out.replace(/`([^`]+)`/g, (_, value: string) => {
    code.push(`<code>${value}</code>`)
    return `\u0000${code.length - 1}\u0000`
  })

  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')

  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
    const decoded = href.replace(/&amp;/g, '&')
    const target = decoded.startsWith('/') ? url(decoded) : decoded
    const external = /^https?:\/\//i.test(target)
    return `<a href="${escape(target)}"${external ? ' target="_blank" rel="noreferrer"' : ''}>${label}</a>`
  })

  out = out.replace(/\u0000(\d+)\u0000/g, (_, index: string) => code[Number(index)] ?? '')

  return out.replace(/\n/g, '<br>')
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export { escape as escapeHtml }
