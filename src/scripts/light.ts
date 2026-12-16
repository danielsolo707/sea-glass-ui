// The single light source + Aimable Flashlight spotlight.
// One pointer listener, eased per element, written into --sg-sx / --sg-sy (and
// proximity --sg-glow when the flashlight beam is active).

import { prefersReducedMotion } from './ui'

type Piece = {
  el: HTMLElement
  cx: number
  cy: number
  sx: number
  sy: number
  tx: number
  ty: number
  visible: boolean
}

const reduce = prefersReducedMotion()
const root = document.documentElement

export function initLight(): void {
  const pieces = new Map<HTMLElement, Piece>()

  const collect = (): void => {
    document.querySelectorAll<HTMLElement>('.sg').forEach((el) => {
      if (pieces.has(el)) return
      pieces.set(el, {
        el,
        cx: 0,
        cy: 0,
        sx: 6,
        sy: 10,
        tx: 6,
        ty: 10,
        visible: true,
      })
    })
  }

  collect()
  if (pieces.size === 0 && !document.querySelector('[data-torch-toggle]')) return

  let pointerX: number | null = null
  let pointerY: number | null = null
  let aiming = false
  let measureTimer = 0
  let dusk = root.dataset.sgMode === 'dusk'
  let torch = root.dataset.sgTorch === 'on'

  const defaults = (): [number, number] => (dusk ? [0.18, 0.98] : [0.51, 0.86])

  const measure = (): void => {
    collect()
    for (const piece of pieces.values()) {
      if (!piece.el.isConnected) {
        pieces.delete(piece.el)
        continue
      }
      const box = piece.el.getBoundingClientRect()
      piece.cx = box.left + box.width / 2
      piece.cy = box.top + box.height / 2
      piece.visible =
        (box.width > 0 || box.height > 0) &&
        box.bottom > -120 &&
        box.top < window.innerHeight + 120
    }
    if (pointerX !== null) aim()
  }

  const scheduleMeasure = (delay = 360): void => {
    window.clearTimeout(measureTimer)
    measureTimer = window.setTimeout(measure, delay)
  }

  const syncTorchUI = (): void => {
    root.dataset.sgTorch = torch ? 'on' : 'off'
    document.querySelectorAll<HTMLElement>('[data-torch-toggle]').forEach((button) => {
      button.setAttribute('aria-pressed', String(torch))
      button.setAttribute('aria-label', torch ? 'Turn off flashlight spotlight' : 'Flashlight spotlight')
      button.setAttribute('title', torch ? 'Turn off flashlight spotlight' : 'Flashlight spotlight')
    })
    document.querySelectorAll<HTMLElement>('[data-stage-hint]').forEach((hint) => {
      hint.textContent = torch
        ? 'Move your cursor to aim the flashlight · Esc to turn off'
        : 'Move your cursor — one light source'
    })
  }

  const setTorch = (next: boolean): void => {
    if (torch === next) return
    torch = next
    syncTorchUI()
    if (!torch) {
      for (const piece of pieces.values()) {
        piece.el.style.removeProperty('--sg-glow')
      }
    }
    measure()
    aim()
  }

  const frame = (): void => {
    let moving = false
    for (const piece of pieces.values()) {
      if (!piece.visible) continue
      piece.sx += (piece.tx - piece.sx) * 0.14
      piece.sy += (piece.ty - piece.sy) * 0.14
      if (Math.abs(piece.tx - piece.sx) > 0.02 || Math.abs(piece.ty - piece.sy) > 0.02) moving = true
      piece.el.style.setProperty('--sg-sx', piece.sx.toFixed(2))
      piece.el.style.setProperty('--sg-sy', piece.sy.toFixed(2))
    }
    aiming = moving
    if (moving) requestAnimationFrame(frame)
  }

  const aim = (): void => {
    if (reduce) return
    const [ddx, ddy] = defaults()

    for (const piece of pieces.values()) {
      if (!piece.visible) continue
      let dx = ddx
      let dy = ddy
      let magnitude = torch ? 13 : 11.5

      if (pointerX !== null && pointerY !== null) {
        const vx = piece.cx - pointerX
        const vy = piece.cy - pointerY
        const length = Math.hypot(vx, vy) || 1
        const influence = Math.min(1, length / 190) * (torch ? 0.92 : 0.65)
        dx = ddx + (vx / length - ddx) * influence
        dy = ddy + (vy / length - ddy) * influence
        const norm = Math.hypot(dx, dy) || 1
        dx /= norm
        dy /= norm
        magnitude = torch
          ? 9.5 + 8.5 * Math.min(1, length / 600)
          : 10.2 + 4.8 * Math.min(1, length / 680)

        if (torch) {
          const proximity = Math.max(0, 1 - length / 360)
          piece.el.style.setProperty('--sg-glow', (proximity * 0.95).toFixed(2))
        }
      } else if (torch) {
        piece.el.style.removeProperty('--sg-glow')
      }

      piece.tx = dx * magnitude
      piece.ty = dy * magnitude
    }

    if (!aiming) {
      aiming = true
      requestAnimationFrame(frame)
    }
  }

  let pending = false
  const onPointer = (x: number, y: number): void => {
    pointerX = x
    pointerY = y
    if (torch) {
      root.style.setProperty('--sg-fx', `${Math.round(x)}px`)
      root.style.setProperty('--sg-fy', `${Math.round(y)}px`)
    }
    if (reduce || pending) return
    pending = true
    requestAnimationFrame(() => {
      pending = false
      aim()
    })
  }

  window.addEventListener('pointermove', (event) => onPointer(event.clientX, event.clientY), { passive: true })
  window.addEventListener('pointerdown', (event) => onPointer(event.clientX, event.clientY), { passive: true })
  document.documentElement.addEventListener('pointerleave', () => {
    pointerX = null
    pointerY = null
    aim()
  })

  document.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-torch-toggle]')
    if (!button) return
    if (pointerX === null || pointerY === null) {
      const box = button.getBoundingClientRect()
      root.style.setProperty('--sg-fx', `${Math.round(box.left + box.width / 2)}px`)
      root.style.setProperty('--sg-fy', `${Math.round(box.top + box.height / 2)}px`)
    }
    setTorch(!torch)
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && torch) setTorch(false)
  })

  window.addEventListener('scroll', () => scheduleMeasure(110), { passive: true })
  window.addEventListener('resize', () => scheduleMeasure(140))

  window.addEventListener('sg:mode', (event) => {
    dusk = (event as CustomEvent<string>).detail === 'dusk'
    aim()
  })

  window.addEventListener('sg:layout', () => scheduleMeasure(60))

  syncTorchUI()
  scheduleMeasure(350)
  measure()
  aim()

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => scheduleMeasure(240)).catch(() => {})
  }
}
