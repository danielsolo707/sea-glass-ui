// Base-path aware URLs. The site is served from /sea-glass-ui/ on GitHub Pages
// and from the same path locally, so every internal link goes through here.

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')

export function url(path = '/'): string {
  if (!path) return BASE + '/'
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('#')) {
    return path
  }
  const clean = path.startsWith('/') ? path : `/${path}`
  return `${BASE}${clean}`
}

export const SITE_ORIGIN = 'https://danielsolo707.github.io'
export const SITE_BASE = `${SITE_ORIGIN}${BASE || ''}`

export function absolute(path = '/'): string {
  return new URL(url(path), SITE_ORIGIN).href
}

export function isCurrent(pathname: string, href: string): boolean {
  const target = url(href)
  if (href === '/') return pathname === target
  return pathname === target || pathname.startsWith(target)
}
