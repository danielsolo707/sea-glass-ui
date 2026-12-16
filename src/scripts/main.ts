// The site entry point. Every module is progressive: nothing here is required
// to read a page, only to make the glass answer the pointer.

import { initTheme } from './theme'
import { initLight } from './light'
import { initSearch } from './search'
import { initComponents } from './interactions'
import { initStudio } from './studio'
import { copyText, iconNode, prefersReducedMotion, showToast } from './ui'

/* Header & sliding dock indicator ----------------------------------------- */

function initHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-header]')
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]')
  const panel = document.querySelector<HTMLElement>('[data-mobile-nav]')
  let closeTimer = 0

  if (header) {
    let ticking = false
    const paint = (): void => {
      ticking = false
      header.classList.toggle('is-stuck', window.scrollY > 10)
    }
    paint()
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return
        ticking = true
        requestAnimationFrame(paint)
      },
      { passive: true },
    )

    // Sliding highlight pill on desktop primary nav
    const nav = header.querySelector<HTMLElement>('[data-main-nav]')
    const pill = nav?.querySelector<HTMLElement>('[data-nav-hl]')
    if (nav && pill) {
      const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('.nav-link'))
      let shown = false

      const moveTo = (el: HTMLElement | null): void => {
        if (!el) return
        pill.style.transition = shown
          ? 'translate 220ms cubic-bezier(.16, 1, .3, 1), width 220ms cubic-bezier(.16, 1, .3, 1), opacity 150ms ease'
          : 'opacity 150ms ease'
        pill.style.translate = `${el.offsetLeft}px 0`
        pill.style.width = `${el.offsetWidth}px`
        pill.style.opacity = '1'
        shown = true
      }

      const hide = (): void => {
        pill.style.opacity = '0'
        shown = false
      }

      links.forEach((link) => {
        link.addEventListener('pointerenter', (event) => {
          if (event.pointerType === 'mouse') moveTo(link)
        })
        link.addEventListener('focus', () => moveTo(link))
      })

      nav.addEventListener('pointerleave', hide)
      nav.addEventListener('focusout', (event) => {
        if (!nav.contains(event.relatedTarget as Node | null)) hide()
      })
    }
  }

  if (!toggle || !panel) return

  const setOpen = (open: boolean, focus = true): void => {
    window.clearTimeout(closeTimer)
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    document.documentElement.classList.toggle('menu-open', open)

    if (open) {
      panel.hidden = false
      requestAnimationFrame(() => panel.classList.add('is-open'))
      if (focus) panel.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true })
    } else {
      panel.classList.remove('is-open')
      closeTimer = window.setTimeout(() => {
        panel.hidden = true
      }, 280)
    }
  }

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true')
  })

  panel.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a')) setOpen(false, false)
  })

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return
    setOpen(false, false)
    toggle.focus({ preventScroll: true })
  })

  window.addEventListener('resize', () => {
    if (window.innerWidth > 940 && toggle.getAttribute('aria-expanded') === 'true') setOpen(false, false)
  })

  setOpen(false, false)
}

/* Docs sidebar ------------------------------------------------------------ */

function initSidebar(): void {
  const sidebar = document.querySelector<HTMLElement>('[data-sidebar]')
  const toggle = document.querySelector<HTMLButtonElement>('[data-sidebar-toggle]')
  const backdrop = document.querySelector<HTMLButtonElement>('[data-sidebar-close]')
  if (!sidebar) return

  const setOpen = (open: boolean): void => {
    sidebar.classList.toggle('is-open', open)
    backdrop?.classList.toggle('is-open', open)
    toggle?.setAttribute('aria-expanded', String(open))
    document.documentElement.classList.toggle('sidebar-open', open)
    if (open) {
      sidebar.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true })
    }
  }

  toggle?.addEventListener('click', () => setOpen(!sidebar.classList.contains('is-open')))
  backdrop?.addEventListener('click', () => {
    setOpen(false)
    toggle?.focus({ preventScroll: true })
  })

  sidebar.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a')) setOpen(false)
  })

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !sidebar.classList.contains('is-open')) return
    setOpen(false)
    toggle?.focus({ preventScroll: true })
  })

  window.addEventListener('resize', () => {
    if (window.innerWidth > 880) setOpen(false)
  })
}

/* Code tabs --------------------------------------------------------------- */

function initCodeTabs(): void {
  document.querySelectorAll<HTMLElement>('[data-code-tabs]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-code-tab]'))
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-code-panel]'))
    if (tabs.length === 0 || tabs.length !== panels.length) return

    const select = (index: number, focus = false): void => {
      tabs.forEach((tab, tabIndex) => {
        const active = tabIndex === index
        tab.setAttribute('aria-selected', String(active))
        tab.tabIndex = active ? 0 : -1
        panels[tabIndex].hidden = !active
      })
      if (focus) tabs[index]?.focus({ preventScroll: true })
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
  })
}

/* Copy code, URLs & page Markdown ----------------------------------------- */

function copyTarget(button: HTMLElement): string {
  const block = button.closest<HTMLElement>('[data-code-block]')
  if (block) return block.querySelector('code')?.textContent ?? ''

  const scope = button.closest<HTMLElement>('[data-copy-scope]')
  if (scope) {
    const code = scope.querySelector('[data-studio-css]') ?? scope.querySelector('pre code') ?? scope.querySelector('pre')
    return code?.textContent ?? ''
  }

  return ''
}

function initCopy(): void {
  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((button) => {
    if (button.dataset.copyReady === 'true') return
    button.dataset.copyReady = 'true'
    const original = button.innerHTML

    button.addEventListener('click', async () => {
      const value = copyTarget(button)
      if (!value.trim()) return
      const copied = await copyText(value)
      showToast(
        copied ? 'Copied to clipboard' : 'Copy failed — select the text instead',
        copied ? 'Nice' : 'OK',
      )
      if (!copied) return

      button.innerHTML = ''
      button.append(iconNode('check', 14))
      button.classList.add('is-copied')
      window.setTimeout(() => {
        button.innerHTML = original
        button.classList.remove('is-copied')
      }, 1600)
    })
  })

  document.querySelectorAll<HTMLElement>('[data-copy-url]').forEach((button) => {
    const original = button.innerHTML
    button.addEventListener('click', async () => {
      const copied = await copyText(window.location.href)
      showToast(copied ? 'Page link copied' : 'Could not copy the link', copied ? 'Nice' : 'OK')
      if (!copied) return
      button.innerHTML = ''
      button.append(iconNode('check', 14), document.createTextNode(' Copied'))
      window.setTimeout(() => {
        button.innerHTML = original
      }, 1600)
    })
  })

  document.querySelectorAll<HTMLButtonElement>('[data-copy-markdown]').forEach((button) => {
    const href = button.dataset.copyMarkdown
    if (!href) return
    const original = button.innerHTML
    button.addEventListener('click', async () => {
      try {
        const res = await fetch(href)
        if (!res.ok) throw new Error(String(res.status))
        const markdown = await res.text()
        const copied = await copyText(markdown)
        showToast(copied ? 'Page Markdown copied' : 'Copy failed — open Markdown instead', copied ? 'Nice' : 'OK')
        if (!copied) return
        button.innerHTML = ''
        button.append(iconNode('check', 13), document.createTextNode(' Copied'))
        window.setTimeout(() => {
          button.innerHTML = original
        }, 1600)
      } catch {
        showToast('Could not fetch Markdown', 'OK')
      }
    })
  })
}

/* Reveal ------------------------------------------------------------------ */

function initReveal(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
  if (items.length === 0) return

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    items.forEach((item) => item.classList.add('is-in'))
    return
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        admission(entry.target as HTMLElement)
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
  )

  function admission(element: HTMLElement): void {
    const parent = element.parentElement
    const siblings = parent ? Array.from(parent.querySelectorAll<HTMLElement>(':scope > [data-reveal]')) : []
    const index = siblings.indexOf(element)
    element.style.transitionDelay = `${Math.max(0, index) * 60}ms`
    element.classList.add('is-in')
  }

  items.forEach((item) => observer.observe(item))
}

/* Table of contents with sliding indicator -------------------------------- */

function initToc(): void {
  const toc = document.querySelector<HTMLElement>('[data-toc]')
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'))
  const marker = toc?.querySelector<HTMLElement>('[data-toc-marker]')
  if (links.length === 0) return

  const targets = links
    .map((link) => ({ link, id: link.dataset.tocLink ?? '', node: document.getElementById(link.dataset.tocLink ?? '') }))
    .filter((entry): entry is { link: HTMLAnchorElement; id: string; node: HTMLElement } => Boolean(entry.node))

  if (targets.length === 0) return

  let ticking = false
  const paint = (): void => {
    ticking = false
    const offset = 136
    let active = targets[0]?.id ?? ''
    for (const target of targets) {
      if (target.node.getBoundingClientRect().top <= offset) active = target.id
    }
    let activeLink: HTMLAnchorElement | null = null
    for (const target of targets) {
      const isCurrent = target.id === active
      target.link.classList.toggle('is-active', isCurrent)
      if (isCurrent) {
        target.link.setAttribute('aria-current', 'location')
        activeLink = target.link
      } else {
        target.link.removeAttribute('aria-current')
      }
    }
    if (marker && activeLink) {
      marker.style.translate = `0 ${activeLink.offsetTop}px`
      marker.style.height = `${activeLink.offsetHeight}px`
      marker.style.opacity = '1'
    }
  }

  paint()
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(paint)
    },
    { passive: true },
  )
  window.addEventListener('resize', paint)
}

/* Page -------------------------------------------------------------------- */

function init(): void {
  initTheme()
  initLight()
  initSearch()
  initComponents()
  initStudio()

  initHeader()
  initSidebar()
  initCodeTabs()
  initCopy()
  initReveal()
  initToc()

  document.documentElement.classList.add('is-ready')
}

init()
