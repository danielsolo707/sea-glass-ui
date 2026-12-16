// Small shared UI utilities: the site toast, the clipboard and runtime icons.

import { ICONS, FILLED } from '../components/icons'

let toastTimer = 0

export function svgMarkup(name: string, size = 20): string {
  const body = ICONS[name] ?? ICONS.circle
  const filled = FILLED.has(name)
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="${filled ? 'none' : 'currentColor'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`
}

export function iconNode(name: string, size = 20): SVGElement {
  const wrapper = document.createElement('div')
  wrapper.innerHTML = svgMarkup(name, size)
  return wrapper.firstElementChild as SVGElement
}

export function showToast(message: string, actionLabel?: string, onAction?: () => void): void {
  const region = document.querySelector<HTMLElement>('[data-toast-region]')
  if (!region) return

  region.replaceChildren()
  window.clearTimeout(toastTimer)

  const toast = document.createElement('div')
  toast.className = 'site-toast'
  toast.setAttribute('role', 'status')

  const text = document.createElement('span')
  text.textContent = message
  toast.append(text)

  let closed = false
  const close = (): void => {
    if (closed) return
    closed = true
    toast.classList.remove('is-visible')
    window.setTimeout(() => toast.remove(), 360)
  }

  if (actionLabel) {
    const action = document.createElement('button')
    action.type = 'button'
    action.textContent = actionLabel
    action.addEventListener('click', () => {
      close()
      onAction?.()
    })
    toast.append(action)
  }

  region.append(toast)
  requestAnimationFrame(() => toast.classList.add('is-visible'))
  toastTimer = window.setTimeout(close, 3900)
}

export async function copyText(value: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      /* fall through to selection fallback */
    }
  }
  try {
    const area = document.createElement('textarea')
    area.value = value
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.left = '-9999px'
    document.body.append(area)
    area.select()
    const fn = (document as Document & { execCommand?: (cmd: string) => boolean }).execCommand
    const copied = typeof fn === 'function' ? fn.call(document, 'copy') : false
    area.remove()
    return copied
  } catch {
    return false
  }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
