// Every interactive recipe on the site: ripples, toggles, switches, segmented
// controls, spring sliders, chips, AI search, elastic tabs & nav pills, live
// wavy media players, dialogs, toasts, FABs, card menus, preview controls and labs.

import { copyText, iconNode, prefersReducedMotion, showToast } from './ui'

const reduce = prefersReducedMotion()

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`
}

function springCurve(): string {
  const val = getComputedStyle(document.documentElement).getPropertyValue('--sg-spring-pop').trim()
  return val || 'cubic-bezier(.34, 1.5, .64, 1)'
}

/** Shared elastic gooey indicator glide across the travel span. */
function glideIndicator(indicator: HTMLElement, toLeft: number, toWidth: number, animate: boolean): void {
  const fromLeft = indicator.offsetLeft
  const fromWidth = indicator.offsetWidth || toWidth
  indicator.style.left = `${toLeft}px`
  indicator.style.width = `${toWidth}px`

  if (!animate || reduce || Math.abs(fromLeft - toLeft) < 1 || typeof indicator.animate !== 'function') return

  const lo = Math.min(fromLeft, toLeft)
  const hi = Math.max(fromLeft + fromWidth, toLeft + toWidth)
  const span = hi - lo

  indicator.getAnimations().forEach((anim) => anim.cancel())
  indicator.animate(
    [
      { left: `${fromLeft}px`, width: `${fromWidth}px`, scale: '1 1', easing: 'cubic-bezier(.3, .7, .3, 1)' },
      { left: `${lo}px`, width: `${span}px`, scale: '1 0.88', offset: 0.36, easing: springCurve() },
      { left: `${toLeft}px`, width: `${toWidth}px`, scale: '1 1' },
    ],
    { duration: 540 },
  )
}

/* Caustic ripples --------------------------------------------------------- */

function initRipples(): void {
  document.addEventListener('pointerdown', (event) => {
    if (reduce) return
    const surface = (event.target as Element).closest<HTMLElement>('.sg--ripple')
    if (!surface || surface.matches(':disabled') || surface.getAttribute('aria-disabled') === 'true') return

    const box = surface.getBoundingClientRect()
    const diameter = Math.max(64, Math.hypot(box.width, box.height) * 1.45)
    const dot = document.createElement('span')
    dot.className = 'sg-ripple'
    dot.style.width = `${diameter}px`
    dot.style.height = `${diameter}px`
    dot.style.left = `${event.clientX - box.left}px`
    dot.style.top = `${event.clientY - box.top}px`
    surface.append(dot)
    dot.addEventListener('animationend', () => dot.remove(), { once: true })
    window.setTimeout(() => dot.remove(), 800)
  })
}

/* Toggles & switches ------------------------------------------------------ */

function initToggles(): void {
  document.addEventListener('click', (event) => {
    const toggle = (event.target as Element).closest<HTMLElement>('[data-toggle]')
    if (toggle) {
      const next = toggle.getAttribute('aria-pressed') !== 'true'
      toggle.setAttribute('aria-pressed', String(next))
      return
    }

    const sw = (event.target as Element).closest<HTMLElement>('[data-switch]')
    if (sw) {
      const next = sw.getAttribute('aria-checked') !== 'true'
      sw.setAttribute('aria-checked', String(next))
    }
  })
}

/* Segmented controls ------------------------------------------------------ */

function initSegmented(): void {
  document.querySelectorAll<HTMLElement>('[data-seg]').forEach((seg) => {
    const items = Array.from(seg.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
    if (items.length === 0) return

    const usesGreenPair = items.some(
      (item) => item.classList.contains('sg--green') || item.classList.contains('sg--green-soft'),
    )

    const select = (index: number, focus = false): void => {
      items.forEach((item, itemIndex) => {
        const selected = itemIndex === index
        item.classList.toggle('is-sel', selected)
        item.setAttribute('aria-checked', String(selected))
        item.tabIndex = selected ? 0 : -1
        if (usesGreenPair) {
          item.classList.toggle('sg--green', selected)
          item.classList.toggle('sg--green-soft', !selected)
        }
      })
      if (focus) items[index]?.focus({ preventScroll: true })
      window.dispatchEvent(new Event('sg:layout'))
    }

    items.forEach((item, index) => {
      item.addEventListener('click', () => select(index))
      item.addEventListener('keydown', (event) => {
        let next = index
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % items.length
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = items.length - 1
        else return
        event.preventDefault()
        select(next, true)
      })
    })
  })
}

/* Critically-damped spring sliders ---------------------------------------- */

type SliderController = {
  set: (value: number, drag?: boolean) => void
  destroy: () => void
}

function createSlider(slider: HTMLElement): SliderController {
  const min = Number(slider.getAttribute('aria-valuemin') ?? '0')
  const max = Number(slider.getAttribute('aria-valuemax') ?? '100')
  const span = Math.max(1, max - min)
  const output = slider.closest<HTMLElement>('[data-slider-demo]')?.querySelector<HTMLElement>('[data-slider-out]')

  let target = Number(slider.getAttribute('aria-valuenow') ?? '72')
  let current = target
  let velocity = 0
  let lastTime = performance.now()
  let raf = 0
  let dragging = false

  const handle = slider.querySelector<HTMLElement>('.g-slider__handle')

  const paint = (val: number, hy = 1): void => {
    const percent = Math.max(0, Math.min(100, ((val - min) / span) * 100))
    slider.style.setProperty('--v', percent.toFixed(2))
    slider.style.setProperty('--hy', hy.toFixed(3))
    const rounded = Math.round(target)
    slider.setAttribute('aria-valuenow', String(rounded))
    slider.setAttribute('aria-valuetext', `${Math.round(((target - min) / span) * 100)} percent`)
    if (handle) handle.dataset.val = `${Math.round(percent)}%`
    if (output) output.textContent = String(rounded)
  }

  const step = (now: number): void => {
    const dt = Math.min(0.033, (now - lastTime) / 1000)
    lastTime = now

    const k = 420
    const damping = 2 * Math.sqrt(k) * 0.82
    const normDiff = (target - current) / span
    velocity += (normDiff * k - velocity * damping) * dt
    current += velocity * span * dt

    const hy = 1 + Math.min(0.24, Math.abs(velocity) * 0.34)
    paint(current, hy)

    if (Math.abs(velocity) > 0.0008 || Math.abs(target - current) > 0.05) {
      raf = requestAnimationFrame(step)
    } else {
      current = target
      velocity = 0
      paint(current, 1)
      raf = 0
    }
  }

  const set = (next: number, _drag = false, instant = false): void => {
    target = Math.max(min, Math.min(max, next))
    if (instant || reduce) {
      current = target
      velocity = 0
      paint(current, 1)
      return
    }
    if (!raf) {
      lastTime = performance.now()
      raf = requestAnimationFrame(step)
    }
  }

  const fromEvent = (event: PointerEvent): number => {
    const box = slider.getBoundingClientRect()
    const leftPad = 48
    const rightPad = 22
    const usable = Math.max(1, box.width - leftPad - rightPad)
    const ratio = Math.max(0, Math.min(1, (event.clientX - box.left - leftPad) / usable))
    return min + ratio * span
  }

  const down = (event: PointerEvent): void => {
    if (event.button !== 0) return
    event.preventDefault()
    dragging = true
    slider.classList.add('is-drag')
    slider.setPointerCapture(event.pointerId)
    slider.focus({ preventScroll: true })
    set(fromEvent(event), false)
  }

  const move = (event: PointerEvent): void => {
    if (!dragging) return
    set(fromEvent(event), true)
  }

  const up = (): void => {
    if (!dragging) return
    dragging = false
    slider.classList.remove('is-drag')
  }

  const key = (event: KeyboardEvent): void => {
    const inc = event.shiftKey ? 10 : 2
    let next = target
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next += inc
        break
      case 'ArrowLeft':
      case 'ArrowDown':
        next -= inc
        break
      case 'PageUp':
        next += 10
        break
      case 'PageDown':
        next -= 10
        break
      case 'Home':
        next = min
        break
      case 'End':
        next = max
        break
      default:
        return
    }
    event.preventDefault()
    set(next, true)
  }

  slider.addEventListener('pointerdown', down)
  slider.addEventListener('pointermove', move)
  slider.addEventListener('pointerup', up)
  slider.addEventListener('pointercancel', up)
  slider.addEventListener('keydown', key)
  set(target, false, true)

  return {
    set,
    destroy: () => {
      if (raf) cancelAnimationFrame(raf)
      slider.removeEventListener('pointerdown', down)
      slider.removeEventListener('pointermove', move)
      slider.removeEventListener('pointerup', up)
      slider.removeEventListener('pointercancel', up)
      slider.removeEventListener('keydown', key)
    },
  }
}

function initSliders(): void {
  document.querySelectorAll<HTMLElement>('[data-slider]').forEach((slider) => createSlider(slider))
}

/* Chips ------------------------------------------------------------------- */

function initChips(): void {
  document.querySelectorAll<HTMLElement>('[data-chips]').forEach((group) => {
    group.querySelectorAll<HTMLButtonElement>('.g-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const next = chip.getAttribute('aria-pressed') !== 'true'
        chip.setAttribute('aria-pressed', String(next))
      })
    })
  })
}

/* Search + AI ------------------------------------------------------------- */

function initSearchAI(): void {
  document.querySelectorAll<HTMLElement>('[data-search]').forEach((box) => {
    if (box.dataset.sgReady === 'true') return
    box.dataset.sgReady = 'true'

    const input = box.querySelector<HTMLInputElement>('.g-search__input')
    const aiButton = box.querySelector<HTMLButtonElement>('[data-search-ai]')
    const micButton = box.querySelector<HTMLButtonElement>('[data-search-mic]')
    const reply = box.querySelector<HTMLElement>('[data-search-reply]')
    const questionEl = box.querySelector<HTMLElement>('[data-search-q]')
    const answerEl = box.querySelector<HTMLElement>('[data-search-a]')
    const backButton = box.querySelector<HTMLButtonElement>('[data-search-back]')
    const stopButton = box.querySelector<HTMLButtonElement>('[data-search-stop]')
    if (!input || !aiButton || !reply || !questionEl || !answerEl) return

    let timer = 0
    let micTimer = 0
    let streamed = ''

    const clearStream = (): void => {
      window.clearInterval(timer)
      timer = 0
    }

    const close = (): void => {
      clearStream()
      window.clearTimeout(micTimer)
      box.classList.remove('is-open', 'is-replying', 'is-listening')
      micButton?.classList.remove('is-live')
      micButton?.setAttribute('aria-pressed', 'false')
      reply.setAttribute('aria-busy', 'false')
      aiButton.setAttribute('aria-expanded', 'false')
      if (stopButton) stopButton.hidden = true
      input.blur()
    }

    const open = (focus = true): void => {
      box.classList.add('is-open')
      aiButton.setAttribute('aria-expanded', 'true')
      if (focus) input.focus({ preventScroll: true })
    }

    const finish = (): void => {
      clearStream()
      answerEl.textContent = streamed
      reply.setAttribute('aria-busy', 'false')
      if (stopButton) stopButton.hidden = true
    }

    const renderWithCursor = (text: string): void => {
      answerEl.textContent = text
      const cursor = document.createElement('span')
      cursor.className = 'g-search__cursor'
      cursor.setAttribute('aria-hidden', 'true')
      answerEl.append(cursor)
    }

    const stream = (question: string, answer: string): void => {
      clearStream()
      window.clearTimeout(micTimer)
      box.classList.remove('is-listening')
      micButton?.classList.remove('is-live')
      micButton?.setAttribute('aria-pressed', 'false')

      questionEl.textContent = question
      reply.setAttribute('aria-busy', 'true')
      box.classList.add('is-open', 'is-replying')
      aiButton.setAttribute('aria-expanded', 'true')
      if (stopButton) stopButton.hidden = false
      streamed = ''

      const words = answer.split(/\s+/).filter(Boolean)
      let index = 0

      if (reduce) {
        streamed = words.join(' ')
        finish()
        return
      }

      renderWithCursor('')
      timer = window.setInterval(() => {
        index += 1
        streamed = words.slice(0, index).join(' ')
        if (index >= words.length) {
          finish()
        } else {
          renderWithCursor(streamed)
        }
      }, 44)
    }

    const answerFor = (value: string): string => box.dataset.answer ?? value

    input.addEventListener('focus', () => {
      if (!box.classList.contains('is-open')) open(false)
    })

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        close()
        return
      }
      if (event.key !== 'Enter' || !input.value.trim()) return
      event.preventDefault()
      stream(input.value.trim(), answerFor(input.value.trim()))
    })

    box.addEventListener('click', (event) => {
      if (box.classList.contains('is-open')) return
      if ((event.target as Element).closest('button, a')) return
      open()
    })

    aiButton.addEventListener('click', (event) => {
      event.stopPropagation()
      if (!box.classList.contains('is-open')) {
        open()
        return
      }
      if (box.classList.contains('is-replying')) {
        finish()
        return
      }
      if (input.value.trim()) stream(input.value.trim(), answerFor(input.value.trim()))
      else close()
    })

    micButton?.addEventListener('click', (event) => {
      event.stopPropagation()
      if (box.classList.contains('is-listening')) {
        clearStream()
        window.clearTimeout(micTimer)
        box.classList.remove('is-listening')
        micButton.classList.remove('is-live')
        micButton.setAttribute('aria-pressed', 'false')
        return
      }

      box.classList.add('is-open', 'is-listening')
      clearStream()
      aiButton.setAttribute('aria-expanded', 'true')
      micButton.classList.add('is-live')
      micButton.setAttribute('aria-pressed', 'true')

      micTimer = window.setTimeout(() => {
        const prompt = box.querySelector<HTMLElement>('[data-search-prompt]')
        const question = prompt?.dataset.question ?? 'How does the light move?'
        const answer = prompt?.dataset.answer ?? answerFor(question)
        input.value = question
        stream(question, answer)
      }, 1250)
    })

    box.querySelectorAll<HTMLButtonElement>('[data-search-prompt]').forEach((prompt) => {
      prompt.addEventListener('click', (event) => {
        event.stopPropagation()
        const question = prompt.dataset.question ?? prompt.textContent?.trim() ?? ''
        const answer = prompt.dataset.answer ?? answerFor(question)
        input.value = question
        stream(question, answer)
      })
    })

    backButton?.addEventListener('click', (event) => {
      event.stopPropagation()
      clearStream()
      box.classList.remove('is-replying', 'is-listening')
      reply.setAttribute('aria-busy', 'false')
      questionEl.textContent = ''
      answerEl.textContent = ''
      input.value = ''
      if (stopButton) stopButton.hidden = true
      input.focus({ preventScroll: true })
    })

    stopButton?.addEventListener('click', (event) => {
      event.stopPropagation()
      if (!timer) return
      finish()
    })

    document.addEventListener('pointerdown', (event) => {
      if (!box.classList.contains('is-open')) return
      if (box.contains(event.target as Node)) return
      close()
    })

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && box.classList.contains('is-open')) close()
    })
  })
}

/* Elastic Tabs ------------------------------------------------------------ */

function initTabs(): void {
  document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((root) => {
    const list = root.querySelector<HTMLElement>('[role="tablist"]')
    const lens = root.querySelector<HTMLElement>('.g-tabs__lens')
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-tab-item]'))
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-tab-panel]'))
    if (!list || !lens || tabs.length === 0) return

    let selected = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'))

    const moveLens = (animate = true): void => {
      const tab = tabs[selected]
      if (!tab) return
      glideIndicator(lens, tab.offsetLeft, tab.offsetWidth, animate)
    }

    const select = (index: number, focus = false, animate = true): void => {
      selected = index
      tabs.forEach((tab, tabIndex) => {
        const active = tabIndex === index
        tab.setAttribute('aria-selected', String(active))
        tab.tabIndex = active ? 0 : -1
        if (panels[tabIndex]) panels[tabIndex].hidden = !active
      })
      moveLens(animate)
      if (focus) tabs[index]?.focus({ preventScroll: true })
      window.dispatchEvent(new Event('sg:layout'))
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index))
      tab.addEventListener('keydown', (event) => {
        let next = index
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
        else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = tabs.length - 1
        else return
        event.preventDefault()
        select(next, true)
      })
    })

    const reposition = (): void => moveLens(false)
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(reposition)
      observer.observe(list)
      tabs.forEach((tab) => observer.observe(tab))
    }
    document.fonts?.ready.then(reposition).catch(() => {})
    requestAnimationFrame(reposition)
    reposition()
  })
}

/* Nav pill ---------------------------------------------------------------- */

function initNav(): void {
  document.querySelectorAll<HTMLElement>('[data-nav]').forEach((nav) => {
    const items = Array.from(nav.querySelectorAll<HTMLButtonElement>('[data-nav-item]'))
    const puck = nav.querySelector<HTMLElement>('.g-nav__puck')
    if (items.length === 0 || !puck) return

    let selected = Math.max(0, items.findIndex((item) => item.classList.contains('is-sel')))

    const movePuck = (animate = true): void => {
      const item = items[selected]
      if (!item) return
      const width = item.offsetWidth
      const left = item.offsetLeft + item.offsetWidth / 2 - width / 2
      glideIndicator(puck, left, width, animate)
    }

    const select = (index: number, focus = false, animate = true): void => {
      selected = index
      items.forEach((item, itemIndex) => {
        const active = itemIndex === index
        item.classList.toggle('is-sel', active)
        item.tabIndex = active ? 0 : -1
        if (active) item.setAttribute('aria-current', 'page')
        else item.removeAttribute('aria-current')
      })

      const dot = items[index]?.querySelector<HTMLElement>('.g-nav__dot')
      if (dot && !dot.classList.contains('is-gone')) {
        dot.classList.add('is-gone')
        showToast('Unread messages cleared', 'Undo', () => {
          dot.classList.remove('is-gone')
        })
      }

      movePuck(animate)
      if (focus) items[index]?.focus({ preventScroll: true })
    }

    items.forEach((item, index) => {
      item.tabIndex = index === selected ? 0 : -1
      item.addEventListener('click', () => select(index))
      item.addEventListener('keydown', (event) => {
        let next = index
        if (event.key === 'ArrowRight') next = (index + 1) % items.length
        else if (event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = items.length - 1
        else return
        event.preventDefault()
        select(next, true)
      })
    })

    const reposition = (): void => movePuck(false)
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(reposition)
      observer.observe(nav)
      items.forEach((item) => observer.observe(item))
    }
    document.fonts?.ready.then(reposition).catch(() => {})
    requestAnimationFrame(reposition)
    reposition()
  })
}

/* Media player with real flowing Material 3 sine-wave --------------------- */

type Track = {
  title: string
  sub: string
  duration: number
  elapsed: number
  tone: string
  icon: string
}

function retriggerClass(el: HTMLElement | null, cls: string): void {
  if (!el || reduce) return
  el.classList.remove(cls)
  void el.offsetWidth
  el.classList.add(cls)
}

function initMedia(): void {
  document.querySelectorAll<HTMLElement>('[data-media]').forEach((player) => {
    if (player.dataset.sgReady === 'true') return
    player.dataset.sgReady = 'true'

    const dataNode = player.querySelector<HTMLScriptElement>('[data-media-tracks]')
    let tracks: Track[] = []
    try {
      tracks = JSON.parse(dataNode?.textContent ?? '[]') as Track[]
    } catch {
      tracks = []
    }
    if (tracks.length === 0) return

    const title = player.querySelector<HTMLElement>('[data-media-title]')
    const sub = player.querySelector<HTMLElement>('[data-media-sub]')
    const art = player.querySelector<HTMLElement>('[data-media-art]')
    const elapsed = player.querySelector<HTMLElement>('[data-media-elapsed]')
    const total = player.querySelector<HTMLElement>('[data-media-total]')
    const play = player.querySelector<HTMLButtonElement>('[data-media-play]')
    const prev = player.querySelector<HTMLButtonElement>('[data-media-prev]')
    const next = player.querySelector<HTMLButtonElement>('[data-media-next]')
    const scrub = player.querySelector<HTMLElement>('[data-media-scrub]')
    const done = player.querySelector<SVGPathElement>('.wave-done')
    const rest = player.querySelector<SVGPathElement>('.wave-rest')
    const knob = player.querySelector<HTMLElement>('.g-media__knob')
    const output = player.querySelector<HTMLButtonElement>('[data-media-output]')
    if (!title || !sub || !scrub) return

    let index = Number(player.dataset.track ?? '0')
    if (!Number.isFinite(index) || index < 0 || index >= tracks.length) index = 0
    let position = tracks[index].elapsed
    let playing = false
    let dragging = false
    let amplitude = 0
    let phase = 0
    let last = performance.now()
    let raf = 0

    const track = (): Track => tracks[index]
    const W = 260
    const CY = 13

    const paintMeta = (animate = false): void => {
      const current = track()
      title.textContent = current.title
      sub.textContent = current.sub
      if (total) total.textContent = formatTime(current.duration)

      if (art) {
        const icon = iconNode(current.icon, 27)
        if (icon) art.replaceChildren(icon)
      }

      player.classList.remove('g-media--blue', 'g-media--magenta')
      if (current.tone === 'blue') player.classList.add('g-media--blue')
      if (current.tone === 'magenta') player.classList.add('g-media--magenta')
      scrub.setAttribute('aria-valuemax', String(Math.round(current.duration)))

      if (animate) {
        retriggerClass(title, 'g-media__swap')
        retriggerClass(sub, 'g-media__swap')
        retriggerClass(art, 'is-popping')
      }
    }

    const paintWave = (): void => {
      const current = track()
      const ratio = Math.max(0, Math.min(1, position / current.duration))
      const hx = Math.max(2, Math.min(W - 3, ratio * W))

      if (done) {
        if (amplitude < 0.04) {
          done.setAttribute('d', `M2 ${CY} L${hx.toFixed(1)} ${CY}`)
        } else {
          let d = `M2 ${CY}`
          for (let x = 2; x <= hx; x += 2.5) {
            const ramp = Math.min(1, (x - 2) / 14)
            const y = CY + amplitude * ramp * Math.sin((x * Math.PI * 2) / 15 + phase)
            d += ` L${x.toFixed(1)} ${y.toFixed(2)}`
          }
          done.setAttribute('d', d)
        }
      }

      if (rest) {
        const startX = Math.min(W - 2, hx + 7)
        rest.setAttribute('d', `M${startX.toFixed(1)} ${CY} L${W - 2} ${CY}`)
      }

      if (knob) knob.style.left = `${(hx / W) * 100}%`
      if (elapsed) elapsed.textContent = formatTime(position)
      scrub.setAttribute('aria-valuenow', String(Math.round(position)))
      scrub.setAttribute('aria-valuetext', `${formatTime(position)} of ${formatTime(current.duration)}`)
    }

    const tick = (now: number): void => {
      const delta = Math.min(0.1, (now - last) / 1000)
      last = now

      if (playing && !dragging) {
        position += delta
        if (position >= track().duration) {
          setTrack((index + 1) % tracks.length, 0, true)
        }
      }

      const targetAmp = playing && !dragging && !reduce ? 3.2 : 0
      amplitude += (targetAmp - amplitude) * Math.min(1, delta * 7.5)
      phase -= delta * (playing ? 6.2 : 2)

      paintWave()

      if (playing || dragging || Math.abs(targetAmp - amplitude) > 0.02) {
        raf = requestAnimationFrame(tick)
      } else {
        amplitude = targetAmp
        paintWave()
        raf = 0
      }
    }

    const wake = (): void => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const setPlaying = (value: boolean): void => {
      playing = value
      player.classList.toggle('is-playing', value)
      play?.setAttribute('aria-pressed', String(value))
      play?.setAttribute('aria-label', value ? 'Pause' : 'Play')
      wake()
    }

    const setTrack = (nextIndex: number, at: number, animate = false): void => {
      index = (nextIndex + tracks.length) % tracks.length
      position = Math.max(0, Math.min(track().duration, at))
      paintMeta(animate)
      paintWave()
    }

    play?.addEventListener('click', () => {
      setPlaying(!playing)
    })

    next?.addEventListener('click', () => {
      setTrack(index + 1, 0, true)
      if (!playing) setPlaying(true)
    })

    prev?.addEventListener('click', () => {
      if (position > 3) setTrack(index, 0)
      else setTrack(index - 1, 0, true)
      if (!playing) setPlaying(true)
    })

    output?.addEventListener('click', () => {
      showToast('Audio output · Sea Glass Buds', 'OK')
    })

    const seek = (event: PointerEvent): void => {
      const waveBox = player.querySelector<HTMLElement>('.g-media__wave')?.getBoundingClientRect() ?? scrub.getBoundingClientRect()
      const ratio = Math.max(0, Math.min(1, (event.clientX - waveBox.left) / waveBox.width))
      position = ratio * track().duration
      paintWave()
    }

    scrub.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      event.preventDefault()
      dragging = true
      scrub.classList.add('is-drag')
      scrub.focus({ preventScroll: true })
      scrub.setPointerCapture(event.pointerId)
      seek(event)
      wake()
    })

    scrub.addEventListener('pointermove', (event) => {
      if (!dragging) return
      seek(event)
    })

    const endDrag = (): void => {
      if (!dragging) return
      dragging = false
      scrub.classList.remove('is-drag')
      wake()
    }
    scrub.addEventListener('pointerup', endDrag)
    scrub.addEventListener('pointercancel', endDrag)

    scrub.addEventListener('keydown', (event) => {
      let nextPos = position
      if (event.key === 'ArrowRight') nextPos += 5
      else if (event.key === 'ArrowLeft') nextPos -= 5
      else if (event.key === 'Home') nextPos = 0
      else if (event.key === 'End') nextPos = track().duration
      else return
      event.preventDefault()
      position = Math.max(0, Math.min(track().duration, nextPos))
      paintWave()
      wake()
    })

    player.dataset.track = String(index)
    paintMeta(false)
    paintWave()
    last = performance.now()
  })
}

/* Mini player & hero ------------------------------------------------------ */

function initMiniPlayers(): void {
  document.querySelectorAll<HTMLElement>('[data-mini-player]').forEach((player) => {
    const button = player.querySelector<HTMLButtonElement>('[data-mini-play]')
    if (!button) return
    button.addEventListener('click', () => {
      const next = !player.classList.contains('is-playing')
      player.classList.toggle('is-playing', next)
      button.setAttribute('aria-pressed', String(next))
      button.setAttribute('aria-label', next ? 'Pause preview' : 'Play preview')
    })
  })
}

function initHeroPlayer(): void {
  const player = document.querySelector<HTMLElement>('[data-hero-player]')
  const button = player?.querySelector<HTMLButtonElement>('[data-hero-play]')
  if (!player || !button) return

  const time = player.querySelector<HTMLElement>('.hero-player__time')
  const duration = 204
  let position = 37
  let playing = false
  let last = performance.now()
  let raf = 0

  const paint = (): void => {
    if (time) time.textContent = `${formatTime(position)} / ${formatTime(duration)}`
  }

  const tick = (now: number): void => {
    const delta = Math.min(0.2, (now - last) / 1000)
    last = now
    position += delta
    if (position >= duration) {
      position = 0
      stop()
      paint()
      return
    }
    paint()
    raf = requestAnimationFrame(tick)
  }

  const stop = (): void => {
    playing = false
    player.classList.remove('is-playing')
    button.setAttribute('aria-pressed', 'false')
    button.setAttribute('aria-label', 'Play the ambient preview')
    if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
    paint()
  }

  button.addEventListener('click', () => {
    if (playing) {
      stop()
      return
    }
    playing = true
    player.classList.add('is-playing')
    button.setAttribute('aria-pressed', 'true')
    button.setAttribute('aria-label', 'Pause the ambient preview')
    last = performance.now()
    paint()
    raf = requestAnimationFrame(tick)
  })

  paint()
}

/* Native glass dialogs ---------------------------------------------------- */

function initDialogs(): void {
  const openers = new WeakMap<HTMLDialogElement, HTMLElement | null>()

  const closeDialog = (dialog: HTMLDialogElement): void => {
    if (!dialog.open) return
    dialog.close()
    const opener = openers.get(dialog)
    if (opener && opener.isConnected) opener.focus({ preventScroll: true })
  }

  document.addEventListener('click', (event) => {
    const trigger = (event.target as Element).closest<HTMLElement>('[data-dialog-open]')
    if (trigger) {
      const id = trigger.dataset.dialogOpen
      const dialog = id ? document.getElementById(id) : null
      if (dialog instanceof HTMLDialogElement) {
        openers.set(dialog, trigger)
        dialog.showModal()
        window.dispatchEvent(new Event('sg:layout'))
      }
      return
    }

    const closer = (event.target as Element).closest<HTMLElement>('[data-dialog-close]')
    if (closer) {
      const dialog = closer.closest('dialog')
      if (dialog instanceof HTMLDialogElement) {
        closeDialog(dialog)
      }
      return
    }

    const confirm = (event.target as Element).closest<HTMLElement>('[data-dialog-confirm]')
    if (confirm) {
      const dialog = confirm.closest('dialog')
      const message = confirm.dataset.dialogConfirm || 'Confirmed'
      if (dialog instanceof HTMLDialogElement) {
        closeDialog(dialog)
        showToast(message, 'OK')
      }
    }
  })

  document.querySelectorAll<HTMLDialogElement>('[data-dialog]').forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        closeDialog(dialog)
      }
    })
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault()
      closeDialog(dialog)
    })
  })
}

/* Toast demo -------------------------------------------------------------- */

function initToastDemos(): void {
  document.querySelectorAll<HTMLElement>('[data-toast-demo]').forEach((demo) => {
    const show = demo.querySelector<HTMLButtonElement>('[data-toast-show]')
    const toast = demo.querySelector<HTMLElement>('[data-toast]')
    const message = demo.querySelector<HTMLElement>('[data-toast-msg]')
    const action = demo.querySelector<HTMLButtonElement>('[data-toast-action]')
    if (!show || !toast) return

    let timer = 0
    const hide = (): void => {
      toast.classList.remove('is-visible')
      window.clearTimeout(timer)
    }

    const reveal = (): void => {
      if (message) message.textContent = 'Palette copied'
      toast.classList.add('is-visible')
      window.clearTimeout(timer)
      timer = window.setTimeout(hide, 3800)
    }

    show.addEventListener('click', reveal)
    action?.addEventListener('click', () => {
      hide()
      showToast('Palette restored', 'Nice')
    })
  })
}

/* FAB speed-dial ---------------------------------------------------------- */

function initFabs(): void {
  document.querySelectorAll<HTMLElement>('[data-fab]').forEach((fab) => {
    const trigger = fab.querySelector<HTMLButtonElement>('[data-fab-trigger]')
    const menu = fab.querySelector<HTMLElement>('.g-fab__menu')
    if (!trigger || !menu) return

    const items = Array.from(menu.querySelectorAll<HTMLButtonElement>('[data-fab-action]'))

    const setOpen = (open: boolean, focusMenu = false): void => {
      fab.classList.toggle('is-open', open)
      trigger.setAttribute('aria-expanded', String(open))
      trigger.setAttribute('aria-label', open ? 'Close create menu' : 'Create')
      menu.inert = !open
      menu.setAttribute('aria-hidden', String(!open))
      if (open) {
        if (focusMenu) requestAnimationFrame(() => items[items.length - 1]?.focus({ preventScroll: true }))
      }
    }

    setOpen(false)

    trigger.addEventListener('click', (event) => {
      const keyboard = event.detail === 0
      setOpen(!fab.classList.contains('is-open'), keyboard)
    })

    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp' && !fab.classList.contains('is-open')) {
        event.preventDefault()
        setOpen(true, true)
      }
    })

    items.forEach((button, index) => {
      button.addEventListener('click', () => {
        setOpen(false)
        showToast(`${button.dataset.fabAction ?? 'Action'} · demo action`, 'OK')
        trigger.focus({ preventScroll: true })
      })
      button.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          items[(index + 1) % items.length]?.focus()
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          items[(index - 1 + items.length) % items.length]?.focus()
        } else if (event.key === 'Home') {
          event.preventDefault()
          items[0]?.focus()
        } else if (event.key === 'End') {
          event.preventDefault()
          items[items.length - 1]?.focus()
        }
      })
    })

    document.addEventListener('pointerdown', (event) => {
      if (!fab.classList.contains('is-open')) return
      if (fab.contains(event.target as Node)) return
      setOpen(false)
    })

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && fab.classList.contains('is-open')) {
        setOpen(false)
        trigger.focus({ preventScroll: true })
      }
    })
  })
}

/* Card menu --------------------------------------------------------------- */

function initCardMenus(): void {
  document.querySelectorAll<HTMLElement>('[data-card-more]').forEach((trigger) => {
    const card = trigger.closest<HTMLElement>('.g-card')
    const menu = card?.querySelector<HTMLElement>('.g-card__pop')
    if (!card || !menu) return

    const items = Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'))

    const setOpen = (open: boolean): void => {
      menu.hidden = !open
      trigger.setAttribute('aria-expanded', String(open))
      if (open) {
        requestAnimationFrame(() => items[0]?.focus({ preventScroll: true }))
      }
    }

    trigger.addEventListener('click', () => setOpen(menu.hidden))

    items.forEach((item, index) => {
      item.addEventListener('click', () => {
        setOpen(false)
        showToast(`${item.dataset.cardAction ?? item.textContent ?? 'Action'} · demo action`, 'OK')
        trigger.focus({ preventScroll: true })
      })
      item.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          setOpen(false)
          trigger.focus({ preventScroll: true })
          return
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        const next = event.key === 'ArrowDown' ? (index + 1) % items.length : (index - 1 + items.length) % items.length
        items[next]?.focus()
      })
    })

    card.querySelector<HTMLButtonElement>('[data-card-open]')?.addEventListener('click', () => {
      showToast('Card opened — wire this to your route.', 'Got it')
    })

    document.addEventListener('pointerdown', (event) => {
      if (menu.hidden) return
      if (card.contains(event.target as Node)) return
      setOpen(false)
    })

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !menu.hidden) {
        setOpen(false)
        trigger.focus({ preventScroll: true })
      }
    })
  })
}

/* Preview card controls: Preview/Code tabs, theme swatches & local Dusk --- */

function initPreviewControls(): void {
  document.querySelectorAll<HTMLElement>('.preview').forEach((preview) => {
    const themeButtons = Array.from(preview.querySelectorAll<HTMLElement>('[data-preview-theme]'))
    themeButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.previewTheme
        if (!id) return
        preview.dataset.theme = id
        themeButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)))
      })
    })

    const modeButton = preview.querySelector<HTMLButtonElement>('[data-preview-mode]')
    modeButton?.addEventListener('click', () => {
      const nextDusk = preview.dataset.sgMode !== 'dusk'
      if (nextDusk) preview.dataset.sgMode = 'dusk'
      else delete preview.dataset.sgMode
      modeButton.setAttribute('aria-pressed', String(nextDusk))
      modeButton.setAttribute('aria-label', nextDusk ? 'Switch preview to Day' : 'Switch preview to Dusk')
    })

    const viewTabs = Array.from(preview.querySelectorAll<HTMLButtonElement>('[data-preview-view]'))
    const viewPanels = Array.from(preview.querySelectorAll<HTMLElement>('[data-preview-panel]'))
    if (viewTabs.length > 0 && viewTabs.length === viewPanels.length) {
      const selectView = (index: number, focus = false): void => {
        viewTabs.forEach((tab, tabIndex) => {
          const active = tabIndex === index
          tab.setAttribute('aria-selected', String(active))
          tab.tabIndex = active ? 0 : -1
          viewPanels[tabIndex].hidden = !active
        })
        if (focus) viewTabs[index]?.focus({ preventScroll: true })
        window.dispatchEvent(new Event('sg:layout'))
      }

      viewTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
          selectView(index)
        })
        tab.addEventListener('keydown', (event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            selectView((index + 1) % viewTabs.length, true)
          }
        })
      })
    }
  })
}

/* Labs (8-layer Anatomy, Springs, Frost) ---------------------------------- */

function initAnatomy(): void {
  document.querySelectorAll<HTMLElement>('[data-anatomy]').forEach((root) => {
    const piece = root.querySelector<HTMLElement>('.lab-piece')
    const rows = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-layer-toggle]'))
    const presets = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-layer-preset]'))
    const note = root.querySelector<HTMLElement>('.layer-list__reset')
    if (!piece) return

    const keys = ['spec', 'haze', 'pigment', 'caustic', 'bevel', 'shadow', 'grain', 'wobble']

    const setLayer = (key: string, on: boolean): void => {
      piece.classList.toggle(`is-off-${key}`, !on)
      const row = rows.find((item) => item.dataset.layerToggle === key)
      if (row) row.setAttribute('aria-pressed', String(on))
    }

    const paintNote = (): void => {
      const on = rows.filter((row) => row.getAttribute('aria-pressed') === 'true').length
      const total = rows.length || keys.length
      if (note) note.textContent = `${on} of ${total} layers on · click to remove one`
      presets.forEach((button) => {
        const isAll = button.dataset.layerPreset === 'all'
        button.setAttribute('aria-pressed', String(isAll ? on === total : on === 0))
      })
    }

    rows.forEach((row) => {
      row.addEventListener('click', () => {
        const key = row.dataset.layerToggle
        if (!key) return
        const on = row.getAttribute('aria-pressed') !== 'true'
        setLayer(key, on)
        paintNote()
      })
    })

    presets.forEach((preset) => {
      preset.addEventListener('click', () => {
        const bare = preset.dataset.layerPreset === 'bare'
        keys.forEach((key) => {
          piece.classList.toggle(`is-off-${key}`, bare)
        })
        rows.forEach((row) => {
          const key = row.dataset.layerToggle
          if (key) setLayer(key, !bare)
        })
        paintNote()
      })
    })

    paintNote()
  })
}

function initSprings(): void {
  document.querySelectorAll<HTMLElement>('[data-spring-lab]').forEach((lab) => {
    const rows = Array.from(lab.querySelectorAll<HTMLElement>('[data-spring-row]'))

    const run = (row: HTMLElement): void => {
      row.classList.remove('is-running')
      void row.offsetWidth
      row.classList.add('is-running')
      window.setTimeout(() => row.classList.remove('is-running'), 1650)
    }

    rows.forEach((row) => {
      row.querySelector<HTMLButtonElement>('[data-spring-run]')?.addEventListener('click', () => {
        run(row)
      })
    })

    lab.querySelector<HTMLButtonElement>('[data-spring-run-all]')?.addEventListener('click', () => {
      rows.forEach((row, index) => window.setTimeout(() => run(row), index * 160))
    })
  })
}

function initFrost(): void {
  document.querySelectorAll<HTMLElement>('[data-frost-lab]').forEach((lab) => {
    const range = lab.querySelector<HTMLInputElement>('[data-frost-range]')
    const preview = lab.querySelector<HTMLElement>('[data-frost-preview]')
    const output = lab.querySelector<HTMLElement>('[data-frost-out]')
    if (!range || !preview) return

    const paint = (): void => {
      const value = Math.max(0, Math.min(100, Number(range.value)))
      const grain = value / 100
      preview.style.setProperty('--sg-grain-opacity', grain.toFixed(2))
      if (output) output.textContent = grain.toFixed(2)
    }

    range.addEventListener('input', paint)
    paint()
  })
}

function initTokenExport(): void {
  document.querySelectorAll<HTMLElement>('[data-token-export]').forEach((box) => {
    const dataNode = box.querySelector<HTMLScriptElement>('[data-te-data]')
    const output = box.querySelector<HTMLElement>('[data-te-output]')
    if (!dataNode?.textContent || !output) return

    type ExportTheme = {
      id: string
      name: string
      bg: string
      warm: string
      handle: string
      slots: Record<string, [string, string, string]>
    }

    let payload: { themes: ExportTheme[]; slots: string[] }
    try {
      payload = JSON.parse(dataNode.textContent) as { themes: ExportTheme[]; slots: string[] }
    } catch {
      return
    }

    const themeButtons = Array.from(box.querySelectorAll<HTMLButtonElement>('[data-te-theme]'))
    const formatButtons = Array.from(box.querySelectorAll<HTMLButtonElement>('[data-te-format]'))
    let activeId = document.documentElement.dataset.theme ?? payload.themes[0]?.id ?? 'sea'
    if (!payload.themes.some((t) => t.id === activeId)) activeId = payload.themes[0]?.id ?? 'sea'
    let format: 'css' | 'tailwind' | 'json' = 'css'

    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const hexSpan = (hex: string) =>
      `<span class="te-val"><i class="te-swatch" style="background:${hex}"></i>${esc(hex)}</span>`

    const activeTheme = (): ExportTheme =>
      payload.themes.find((t) => t.id === activeId) ?? payload.themes[0]

    const rawText = (): string => {
      const theme = activeTheme()
      if (format === 'json') {
        return `${JSON.stringify(
          {
            id: theme.id,
            room: { page: theme.bg, warm: theme.warm, handle: theme.handle },
            slots: Object.fromEntries(
              payload.slots.map((s) => {
                const v = theme.slots[s] ?? ['#ffffff', '#eeeeee', '#111111']
                return [s, { start: v[0], end: v[1], ink: v[2] }]
              }),
            ),
          },
          null,
          2,
        )}\n`
      }
      if (format === 'tailwind') {
        const lines = [
          `/* Sea Glass UI — Tailwind v4 @theme (${theme.name}) */`,
          '@theme {',
          `  --color-sg-page: ${theme.bg};`,
          `  --color-sg-warm: ${theme.warm};`,
          `  --color-sg-handle: ${theme.handle};`,
          '',
        ]
        for (const s of payload.slots) {
          const v = theme.slots[s]
          if (!v) continue
          const kebab = s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
          lines.push(`  --color-sg-${kebab}-a: ${v[0]};`)
          lines.push(`  --color-sg-${kebab}-b: ${v[1]};`)
          lines.push(`  --color-sg-${kebab}-ink: ${v[2]};`)
        }
        lines.push('}', '')
        return lines.join('\n')
      }
      const lines = [
        `/* Sea Glass UI — ${theme.name}. Paste after sea-glass.css. */`,
        `[data-theme="${theme.id}"] {`,
        `  --sg-page: ${theme.bg};`,
        `  --sg-warm: ${theme.warm};`,
        `  --sg-handle: ${theme.handle};`,
        '',
      ]
      for (const s of payload.slots) {
        const v = theme.slots[s]
        if (!v) continue
        lines.push(`  --sg-${s}-a: ${v[0]};`)
        lines.push(`  --sg-${s}-b: ${v[1]};`)
        lines.push(`  --sg-${s}-i: ${v[2]};`)
      }
      lines.push('}', '')
      return lines.join('\n')
    }

    const render = (): void => {
      const theme = activeTheme()
      themeButtons.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.teTheme === theme.id)))
      formatButtons.forEach((btn) => btn.setAttribute('aria-selected', String(btn.dataset.teFormat === format)))

      if (format === 'json') {
        const html = esc(rawText())
          .replace(/"([^"]+)":/g, '<span class="te-key">"$1"</span>:')
          .replace(/"(#[0-9a-f]{6})"/gi, (_, hex) => `"${hexSpan(hex)}"`)
        output.innerHTML = html
        return
      }

      const lines = rawText().split('\n')
      output.innerHTML = lines
        .map((line) => {
          if (line.startsWith('/*')) return `<span class="te-comment">${esc(line)}</span>`
          if (line.startsWith('[') || line.startsWith('@theme') || line === '}') {
            return `<span class="te-sel">${esc(line)}</span>`
          }
          const match = /^(\s+)(--[a-zA-Z0-9-]+)(:\s*)(#[0-9a-f]{6})(;)$/.exec(line)
          if (match) {
            return `${match[1]}<span class="te-key">${esc(match[2])}</span>${esc(match[3])}${hexSpan(match[4])}${esc(match[5])}`
          }
          return esc(line)
        })
        .join('\n')
    }

    themeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!btn.dataset.teTheme) return
        activeId = btn.dataset.teTheme
        render()
      })
    })

    formatButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.teFormat as 'css' | 'tailwind' | 'json' | undefined
        if (!next) return
        format = next
        render()
      })
    })

    box.querySelector<HTMLButtonElement>('[data-te-copy]')?.addEventListener('click', async () => {
      const ok = await copyText(rawText())
      showToast(ok ? `${activeTheme().name} tokens copied` : 'Copy failed', ok ? 'Nice' : 'OK')
    })

    box.querySelector<HTMLButtonElement>('[data-te-download]')?.addEventListener('click', () => {
      const theme = activeTheme()
      const ext = format === 'json' ? 'json' : 'css'
      const mime = format === 'json' ? 'application/json' : 'text/css'
      const blob = new Blob([rawText()], { type: mime })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `sea-glass-${theme.id}.${ext}`
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 2000)
      showToast(`sea-glass-${theme.id}.${ext} downloaded`, 'OK')
    })

    window.addEventListener('sg:theme', (event) => {
      const next = (event as CustomEvent<string>).detail
      if (payload.themes.some((t) => t.id === next)) {
        activeId = next
        render()
      }
    })

    render()
  })
}

export function initComponents(): void {
  initRipples()
  initToggles()
  initSegmented()
  initSliders()
  initChips()
  initSearchAI()
  initTabs()
  initNav()
  initMedia()
  initMiniPlayers()
  initHeroPlayer()
  initDialogs()
  initToastDemos()
  initFabs()
  initCardMenus()
  initPreviewControls()
  initAnatomy()
  initSprings()
  initFrost()
  initTokenExport()
}
