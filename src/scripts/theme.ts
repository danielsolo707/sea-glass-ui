// Theme + room (dusk) controller. Themes are inherited custom properties, so the
// same data attribute that repaints the whole page also repaints every preview.

import { showToast } from './ui'

export type ThemeId = 'sea' | 'dune' | 'mineral'

type ThemeEntry = { id: ThemeId; name: string }

export const THEME_LIST: ThemeEntry[] = [
  { id: 'sea', name: 'Sea glass' },
  { id: 'dune', name: 'Dune glass' },
  { id: 'mineral', name: 'Mineral glass' },
]

const IDS = THEME_LIST.map((theme) => theme.id)
const root = document.documentElement
const THEME_KEY = 'sg-theme'
const MODE_KEY = 'sg-mode'

let current: ThemeId = isTheme(root.dataset.theme) ? root.dataset.theme : 'sea'
let mode: 'day' | 'dusk' = root.dataset.sgMode === 'dusk' ? 'dusk' : 'day'
let waveTimer = 0

function isTheme(value: string | undefined): value is ThemeId {
  return !!value && (IDS as string[]).includes(value)
}

export function themeName(id: string): string {
  return THEME_LIST.find((theme) => theme.id === id)?.name ?? 'Sea glass'
}

export function activeTheme(): ThemeId {
  return current
}

export function activeMode(): 'day' | 'dusk' {
  return mode
}

/** A radial cascade: glass closest to the click changes first. */
function wave(origin?: { x: number; y: number }): void {
  if (!origin) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const pieces = Array.from(document.querySelectorAll<HTMLElement>('.sg'))
  let max = 1
  const distances = pieces.map((piece) => {
    const box = piece.getBoundingClientRect()
    const distance = Math.hypot(box.left + box.width / 2 - origin.x, box.top + box.height / 2 - origin.y)
    max = Math.max(max, distance)
    return { piece, distance }
  })

  distances.forEach(({ piece, distance }) => {
    piece.style.setProperty('--sg-td', `${Math.round((distance / max) * 440)}ms`)
  })

  window.clearTimeout(waveTimer)
  waveTimer = window.setTimeout(() => {
    distances.forEach(({ piece }) => piece.style.removeProperty('--sg-td'))
  }, 1750)
}

function paintMetaColor(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (!meta) return
  const page = getComputedStyle(root).getPropertyValue('--page').trim()
  if (page) meta.content = page
}

function syncThemeUI(): void {
  const name = themeName(current)

  document.querySelectorAll<HTMLElement>('[data-theme-choice]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.themeChoice === current))
  })

  document.querySelectorAll<HTMLElement>('[data-theme-value]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.themeValue === current))
  })

  document.querySelectorAll<HTMLElement>('[data-theme-name]').forEach((label) => {
    label.textContent = `${name.toLowerCase()} · applied to the page`
  })

  document.querySelectorAll<HTMLElement>('[data-theme-orb]').forEach((orb) => {
    const span = orb.querySelector('span')
    if (span) span.textContent = name.charAt(0)
    orb.setAttribute('aria-label', `Change palette (current: ${name})`)
  })
}

export function applyTheme(id: string, origin?: { x: number; y: number }, notify = false): void {
  if (!isTheme(id)) return
  const prev = current
  current = id
  root.dataset.theme = id

  try {
    localStorage.setItem(THEME_KEY, id)
  } catch {
    /* storage is optional */
  }

  syncThemeUI()
  wave(origin)
  paintMetaColor()
  window.dispatchEvent(new CustomEvent<ThemeId>('sg:theme', { detail: id }))

  if (notify && prev !== id) {
    showToast(themeName(id), 'Undo', () => {
      applyTheme(prev, origin, false)
    })
  }
}

export function cycleTheme(origin?: { x: number; y: number }): void {
  const index = IDS.indexOf(current)
  applyTheme(IDS[(index + 1) % IDS.length], origin, true)
}

export function syncModeUI(): void {
  const dusk = mode === 'dusk'
  document.querySelectorAll<HTMLElement>('[data-dusk-toggle]').forEach((button) => {
    button.setAttribute('aria-pressed', String(dusk))
    if (button.classList.contains('icon-btn') || button.classList.contains('hero-mode')) {
      button.setAttribute('aria-label', dusk ? 'Day mode' : 'Dusk mode')
      button.setAttribute('title', dusk ? 'Day mode' : 'Dusk mode')
    }
    button.dataset.mode = mode
  })
}

export function setMode(next: 'day' | 'dusk', origin?: { x: number; y: number }): void {
  mode = next
  root.dataset.sgMode = next

  try {
    localStorage.setItem(MODE_KEY, next)
  } catch {
    /* storage is optional */
  }

  syncModeUI()
  paintMetaColor()
  wave(origin)
  window.dispatchEvent(new CustomEvent('sg:mode', { detail: next }))
}

function centerOf(element: Element): { x: number; y: number } {
  const box = element.getBoundingClientRect()
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
}

export function initTheme(): void {
  applyTheme(isTheme(root.dataset.theme) ? root.dataset.theme : 'sea')
  syncModeUI()
  paintMetaColor()

  document.addEventListener('click', (event) => {
    const target = event.target as Element

    const choice = target.closest<HTMLElement>('[data-theme-choice]')
    if (choice) {
      const id = choice.dataset.themeChoice
      if (id && id !== current) applyTheme(id, centerOf(choice), true)
      return
    }

    const pill = target.closest<HTMLElement>('[data-theme-value]')
    if (pill) {
      const id = pill.dataset.themeValue
      if (id && id !== current) applyTheme(id, centerOf(pill), true)
      return
    }

    const cycle = target.closest<HTMLElement>('[data-theme-cycle]')
    if (cycle) {
      cycleTheme(centerOf(cycle))
      return
    }

    const dusk = target.closest<HTMLElement>('[data-dusk-toggle]')
    if (dusk) {
      setMode(mode === 'dusk' ? 'day' : 'dusk', centerOf(dusk))
    }
  })

  // Press G outside inputs/dialogs to ripple through the 5 glass palettes.
  document.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'g' || event.metaKey || event.ctrlKey || event.altKey) return
    const target = event.target as HTMLElement | null
    if (!target) return
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable ||
      document.querySelector('dialog[open]')
    ) {
      return
    }
    const orb = document.querySelector('[data-theme-orb]') ?? document.querySelector('[data-theme-cycle]')
    cycleTheme(orb ? centerOf(orb) : { x: window.innerWidth / 2, y: 40 })
  })
}
