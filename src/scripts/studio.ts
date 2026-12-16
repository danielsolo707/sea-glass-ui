// Theme Studio: live Pigment Spotlight workbench.
// 12 semantic slots × 3 dials, instant preview spotlight on any selected slot,
// Focus-slot / Full-palette switch, live WCAG status dots, 1-click Auto-fix,
// compact CSS / Tailwind v4 / JSON copy & download, and live 12-slot matrix.

import { copyText, showToast } from './ui'

type Slot = [string, string, string]

type StudioTheme = {
  id: string
  name: string
  bg: string
  warm: string
  handle: string
  slots: Record<string, Slot>
}

type StudioPayload = {
  themes: StudioTheme[]
  slots: string[]
  labels: Record<string, string>
  usage?: Record<string, string>
}

type Channels = 'a' | 'b' | 'i'
type ExportFormat = 'css' | 'tailwind' | 'json'

function cloneSlots(slots: Record<string, Slot>): Record<string, Slot> {
  return Object.fromEntries(Object.entries(slots).map(([key, value]) => [key, [...value] as Slot]))
}

function normalizeHex(raw: string): string | null {
  const clean = raw.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return `#${clean
      .split('')
      .map((c) => c + c)
      .join('')
      .toLowerCase()}`
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return `#${clean.toLowerCase()}`
  }
  return null
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? clean.split('').map((char) => char + char).join('') : clean
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ]
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((value) => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

function slotMinContrast(slot: Slot): number {
  return Math.min(contrast(slot[2], slot[0]), contrast(slot[2], slot[1]))
}

function autoFixInk(slot: Slot, targetRatio = 4.8): string {
  const [a, b, ink] = slot
  if (slotMinContrast(slot) >= targetRatio) return ink

  const avgLum = (luminance(a) + luminance(b)) / 2
  const [ir, ig, ib] = hexToRgb(ink)
  const darken = avgLum >= 0.34
  const goal: [number, number, number] = darken ? [10, 14, 16] : [250, 250, 248]

  for (let step = 1; step <= 48; step += 1) {
    const t = step / 48
    const candidate = rgbToHex(
      ir + (goal[0] - ir) * t,
      ig + (goal[1] - ig) * t,
      ib + (goal[2] - ib) * t,
    )
    if (Math.min(contrast(candidate, a), contrast(candidate, b)) >= targetRatio) {
      return candidate
    }
  }
  return darken ? '#0e1416' : '#fbfaf7'
}

function sanitizeSlug(raw: string): string {
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return clean || 'my-sea'
}

export function initStudio(): void {
  const studio = document.querySelector<HTMLElement>('[data-studio]')
  const dataNode = document.querySelector<HTMLScriptElement>('[data-studio-data]')
  if (!studio || !dataNode?.textContent) return

  let payload: StudioPayload
  try {
    payload = JSON.parse(dataNode.textContent) as StudioPayload
  } catch {
    return
  }

  const { themes, slots, labels, usage = {} } = payload
  const initial = themes[0]
  if (!initial) return

  const previewCard = studio.querySelector<HTMLElement>('.studio__preview')
  const scene = studio.querySelector<HTMLElement>('[data-studio-preview]')
  const focusName = studio.querySelector<HTMLElement>('[data-studio-focus-name]')
  const focusCode = studio.querySelector<HTMLElement>('[data-studio-focus-code]')
  const cardSub = studio.querySelector<HTMLElement>('[data-studio-card-sub]')
  const cardBody = studio.querySelector<HTMLElement>('[data-studio-card-body]')
  const slotToken = studio.querySelector<HTMLElement>('[data-slot-token]')
  const slotButtons = Array.from(studio.querySelectorAll<HTMLButtonElement>('[data-slot]'))
  const baseButtons = Array.from(studio.querySelectorAll<HTMLButtonElement>('[data-studio-base]'))
  const viewButtons = Array.from(studio.querySelectorAll<HTMLButtonElement>('[data-studio-view]'))
  const formatButtons = Array.from(studio.querySelectorAll<HTMLButtonElement>('[data-studio-format]'))
  const nameInput = studio.querySelector<HTMLInputElement>('[data-studio-name]')
  const duskButton = studio.querySelector<HTMLButtonElement>('[data-studio-dusk]')
  const applyPageButton = studio.querySelector<HTMLButtonElement>('[data-studio-apply]')
  const autofixButton = studio.querySelector<HTMLButtonElement>('[data-studio-autofix]')
  const healthPill = document.querySelector<HTMLElement>('[data-studio-health]')
  const healthText = document.querySelector<HTMLElement>('[data-studio-health-text]')
  const matrixRows = Array.from(document.querySelectorAll<HTMLTableRowElement>('[data-matrix-row]'))

  const colorInputs: Record<Channels, HTMLInputElement | null> = {
    a: studio.querySelector<HTMLInputElement>('[data-slot-color="a"]'),
    b: studio.querySelector<HTMLInputElement>('[data-slot-color="b"]'),
    i: studio.querySelector<HTMLInputElement>('[data-slot-color="i"]'),
  }
  const hexInputs: Record<Channels, HTMLInputElement | null> = {
    a: studio.querySelector<HTMLInputElement>('[data-slot-hex="a"]'),
    b: studio.querySelector<HTMLInputElement>('[data-slot-hex="b"]'),
    i: studio.querySelector<HTMLInputElement>('[data-slot-hex="i"]'),
  }
  const contrastA = studio.querySelector<HTMLElement>('[data-contrast-a]')
  const contrastB = studio.querySelector<HTMLElement>('[data-contrast-b]')
  const contrastBadge = studio.querySelector<HTMLElement>('[data-contrast-badge]')

  let base = initial.id
  let currentSlots = cloneSlots(initial.slots)
  let room = { bg: initial.bg, warm: initial.warm, handle: initial.handle }
  let selected = currentSlots.mint ? 'mint' : (slots[0] ?? 'mint')
  let format: ExportFormat = 'css'
  let viewMode: 'slot' | 'all' = 'slot'
  let appliedToRoot = false
  let studioDusk = false

  scene?.removeAttribute('data-theme')

  const writeVarsTo = (target: HTMLElement): void => {
    for (const slot of slots) {
      const value = currentSlots[slot]
      if (!value) continue
      target.style.setProperty(`--sg-${slot}-a`, value[0])
      target.style.setProperty(`--sg-${slot}-b`, value[1])
      target.style.setProperty(`--sg-${slot}-i`, value[2])
    }
    target.style.setProperty('--sg-page', room.bg)
    target.style.setProperty('--sg-warm', room.warm)
    target.style.setProperty('--sg-handle', room.handle)
  }

  const clearVarsFromRoot = (): void => {
    const root = document.documentElement
    for (const slot of slots) {
      root.style.removeProperty(`--sg-${slot}-a`)
      root.style.removeProperty(`--sg-${slot}-b`)
      root.style.removeProperty(`--sg-${slot}-i`)
    }
    root.style.removeProperty('--sg-page')
    root.style.removeProperty('--sg-warm')
    root.style.removeProperty('--sg-handle')
  }

  const themeSlug = (): string => sanitizeSlug(nameInput?.value ?? 'my-sea')

  const exportText = (): string => {
    const slug = themeSlug()

    if (format === 'json') {
      return `${JSON.stringify(
        {
          id: slug,
          room: { page: room.bg, warm: room.warm, handle: room.handle },
          slots: Object.fromEntries(
            slots.map((slot) => {
              const value = currentSlots[slot] ?? ['#ffffff', '#eeeeee', '#111111']
              return [slot, { start: value[0], end: value[1], ink: value[2] }]
            }),
          ),
        },
        null,
        2,
      )}\n`
    }

    if (format === 'tailwind') {
      const lines = [
        `/* Sea Glass UI — Tailwind v4 @theme tokens (${slug}) */`,
        '@theme {',
        `  --color-sg-page: ${room.bg};`,
        `  --color-sg-warm: ${room.warm};`,
        `  --color-sg-handle: ${room.handle};`,
        '',
      ]
      for (const slot of slots) {
        const value = currentSlots[slot]
        if (!value) continue
        const kebab = slot.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
        lines.push(`  --color-sg-${kebab}-a: ${value[0]};`)
        lines.push(`  --color-sg-${kebab}-b: ${value[1]};`)
        lines.push(`  --color-sg-${kebab}-ink: ${value[2]};`)
      }
      lines.push('}', '')
      return lines.join('\n')
    }

    const lines = [
      '/* Sea Glass UI — generated theme. Paste after sea-glass.css. */',
      `[data-theme="${slug}"] {`,
      `  --sg-page: ${room.bg};`,
      `  --sg-warm: ${room.warm};`,
      `  --sg-handle: ${room.handle};`,
      '',
    ]
    for (const slot of slots) {
      const value = currentSlots[slot]
      if (!value) continue
      lines.push(`  --sg-${slot}-a: ${value[0]};`)
      lines.push(`  --sg-${slot}-b: ${value[1]};`)
      lines.push(`  --sg-${slot}-i: ${value[2]};`)
    }
    lines.push('}', '')
    return lines.join('\n')
  }

  const apply = (): void => {
    writeVarsTo(studio)
    if (!studioDusk) {
      studio.style.setProperty('--stage', room.bg)
    } else {
      studio.style.removeProperty('--stage')
    }
    if (appliedToRoot) writeVarsTo(document.documentElement)

    let passingCount = 0

    slotButtons.forEach((button) => {
      const slot = button.dataset.slot ?? ''
      const value = currentSlots[slot]
      const swatch = button.querySelector<HTMLElement>('.slot-btn__swatch')
      const dot = button.querySelector<HTMLElement>('[data-slot-dot]')
      if (!value || !swatch) return
      swatch.style.setProperty('--a', value[0])
      swatch.style.setProperty('--b', value[1])
      const ok = slotMinContrast(value) >= 4.5
      if (ok) passingCount += 1
      dot?.classList.toggle('is-fail', !ok)
    })

    if (healthText) {
      healthText.textContent = `${passingCount}/${slots.length} WCAG AA`
    }
    healthPill?.classList.toggle('is-warn', passingCount < slots.length)

    const label = labels[selected] ?? selected
    const role = usage[selected] ?? 'Semantic glass pigment'
    if (slotToken) slotToken.textContent = `--sg-${selected}`
    if (focusName) focusName.textContent = label
    if (focusCode) focusCode.textContent = `--sg-${selected}`
    if (cardSub) cardSub.textContent = `${label} · --sg-${selected}`
    if (cardBody) cardBody.textContent = `${role} — tune the gradient stops or ink on the right to see this glass shift live.`

    const value = currentSlots[selected]
    if (value) {
      // Spotlight variables drive live side-preview recoloring when Focus slot is active
      studio.style.setProperty('--sg-focus-a', value[0])
      studio.style.setProperty('--sg-focus-b', value[1])
      studio.style.setProperty('--sg-focus-i', value[2])

      const channels: Channels[] = ['a', 'b', 'i']
      channels.forEach((channel, index) => {
        const input = colorInputs[channel]
        if (input) input.value = value[index]
        const hex = hexInputs[channel]
        if (hex && document.activeElement !== hex) hex.value = value[index]
      })

      const first = contrast(value[2], value[0])
      const second = contrast(value[2], value[1])
      const minimum = Math.min(first, second)
      if (contrastA) contrastA.textContent = `${first.toFixed(2)}:1`
      if (contrastB) contrastB.textContent = `${second.toFixed(2)}:1`
      if (contrastBadge) {
        contrastBadge.textContent = minimum >= 7 ? 'AAA' : minimum >= 4.5 ? 'AA' : 'FAIL'
        contrastBadge.classList.toggle('badge-aa--fail', minimum < 4.5)
      }
      if (autofixButton) {
        autofixButton.classList.toggle('is-needed', minimum < 4.5)
        autofixButton.disabled = minimum >= 4.8
      }
    }

    // Update live 12-slot Contrast Matrix rows
    matrixRows.forEach((row) => {
      const slot = row.dataset.matrixRow ?? ''
      const slotVal = currentSlots[slot]
      if (!slotVal) return
      row.classList.toggle('is-selected', slot === selected)

      const swatchA = row.querySelector<HTMLElement>('[data-cell-swatch="a"]')
      const swatchB = row.querySelector<HTMLElement>('[data-cell-swatch="b"]')
      const swatchI = row.querySelector<HTMLElement>('[data-cell-swatch="i"]')
      const hexA = row.querySelector<HTMLElement>('[data-cell-hex="a"]')
      const hexB = row.querySelector<HTMLElement>('[data-cell-hex="b"]')
      const hexI = row.querySelector<HTMLElement>('[data-cell-hex="i"]')
      const cell = row.querySelector<HTMLElement>('[data-cell-contrast]')

      if (swatchA) swatchA.style.background = slotVal[0]
      if (swatchB) swatchB.style.background = slotVal[1]
      if (swatchI) swatchI.style.background = slotVal[2]
      if (hexA) hexA.textContent = slotVal[0]
      if (hexB) hexB.textContent = slotVal[1]
      if (hexI) hexI.textContent = slotVal[2]

      if (cell) {
        const minRatio = slotMinContrast(slotVal)
        const grade = minRatio >= 7 ? 'AAA' : minRatio >= 4.5 ? 'AA' : 'FAIL'
        cell.classList.toggle('is-pass', minRatio >= 4.5)
        cell.classList.toggle('is-fail', minRatio < 4.5)
        cell.innerHTML = `${minRatio.toFixed(2)}:1 <small>${grade}</small>`
      }
    })

    baseButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.studioBase === base))
    })

    if (scene) scene.dataset.studioFocus = viewMode
    viewButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.studioView === viewMode))
    })
  }

  const loadBase = (id: string): void => {
    const theme = themes.find((item) => item.id === id)
    if (!theme) return
    base = theme.id
    currentSlots = cloneSlots(theme.slots)
    room = { bg: theme.bg, warm: theme.warm, handle: theme.handle }
    apply()
  }

  const selectSlot = (slot: string): void => {
    if (!currentSlots[slot]) return
    selected = slot
    slotButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.slot === slot)))
    apply()
  }

  slotButtons.forEach((button) => {
    button.addEventListener('click', () => {
      viewMode = 'slot'
      selectSlot(button.dataset.slot ?? selected)
    })
    button.addEventListener('keydown', (event) => {
      const index = slotButtons.indexOf(button)
      let next = index
      if (event.key === 'ArrowRight') next = (index + 1) % slotButtons.length
      else if (event.key === 'ArrowLeft') next = (index - 1 + slotButtons.length) % slotButtons.length
      else return
      event.preventDefault()
      const target = slotButtons[next]
      target?.focus()
      if (target?.dataset.slot) {
        viewMode = 'slot'
        selectSlot(target.dataset.slot)
      }
    })
  })

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.studioView as 'slot' | 'all' | undefined
      if (!next) return
      viewMode = next
      apply()
    })
  })

  matrixRows.forEach((row) => {
    const activate = () => {
      const slot = row.dataset.matrixRow
      if (!slot) return
      viewMode = 'slot'
      selectSlot(slot)
      studio.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
    row.addEventListener('click', activate)
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        activate()
      }
    })
  })

  ;(['a', 'b', 'i'] as Channels[]).forEach((channel, index) => {
    colorInputs[channel]?.addEventListener('input', (event) => {
      const input = event.currentTarget as HTMLInputElement
      const value = currentSlots[selected]
      if (!value) return
      value[index] = input.value.toLowerCase()
      apply()
    })

    hexInputs[channel]?.addEventListener('change', (event) => {
      const input = event.currentTarget as HTMLInputElement
      const normalized = normalizeHex(input.value)
      const value = currentSlots[selected]
      if (!value) return
      if (normalized) value[index] = normalized
      apply()
    })
  })

  autofixButton?.addEventListener('click', () => {
    const value = currentSlots[selected]
    if (!value) return
    const fixed = autoFixInk(value, 4.8)
    if (fixed !== value[2]) {
      value[2] = fixed
      apply()
      showToast(`Ink adjusted to ${fixed} (WCAG AA)`, 'OK')
    }
  })

  formatButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.studioFormat as ExportFormat | undefined
      if (!next) return
      format = next
      formatButtons.forEach((btn) => btn.setAttribute('aria-selected', String(btn === button)))
    })
  })

  baseButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.studioBase) loadBase(button.dataset.studioBase)
    })
  })

  duskButton?.addEventListener('click', () => {
    studioDusk = !studioDusk
    duskButton.setAttribute('aria-pressed', String(studioDusk))
    if (previewCard) {
      if (studioDusk) previewCard.dataset.sgMode = 'dusk'
      else delete previewCard.dataset.sgMode
    }
    apply()
  })

  applyPageButton?.addEventListener('click', () => {
    appliedToRoot = !appliedToRoot
    applyPageButton.setAttribute('aria-pressed', String(appliedToRoot))
    if (appliedToRoot) {
      writeVarsTo(document.documentElement)
      showToast('Custom palette live on this page', 'Revert', () => {
        appliedToRoot = false
        applyPageButton.setAttribute('aria-pressed', 'false')
        clearVarsFromRoot()
      })
    } else {
      clearVarsFromRoot()
      showToast('Reverted to site theme', 'OK')
    }
  })

  studio.querySelector<HTMLButtonElement>('[data-studio-reset]')?.addEventListener('click', () => {
    if (appliedToRoot) {
      appliedToRoot = false
      applyPageButton?.setAttribute('aria-pressed', 'false')
      clearVarsFromRoot()
    }
    loadBase(base)
    showToast('Studio reset to the base palette', 'OK')
  })

  studio.querySelector<HTMLButtonElement>('[data-studio-copy]')?.addEventListener('click', async () => {
    const copied = await copyText(exportText())
    const label = format === 'json' ? 'JSON tokens' : format === 'tailwind' ? 'Tailwind v4 @theme' : 'Theme CSS'
    showToast(copied ? `${label} copied` : 'Copy failed', copied ? 'Nice' : 'OK')
  })

  studio.querySelector<HTMLButtonElement>('[data-studio-download]')?.addEventListener('click', () => {
    const slug = themeSlug()
    const ext = format === 'json' ? 'json' : 'css'
    const mime = format === 'json' ? 'application/json' : 'text/css'
    const blob = new Blob([exportText()], { type: mime })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${slug}.${ext}`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
    showToast(`${slug}.${ext} downloaded`, 'OK')
  })

  window.addEventListener('sg:theme', (event) => {
    const id = (event as CustomEvent<string>).detail
    if (appliedToRoot) {
      appliedToRoot = false
      applyPageButton?.setAttribute('aria-pressed', 'false')
      clearVarsFromRoot()
    }
    loadBase(id)
  })

  selectSlot(selected)
}
