// The command palette. Native <dialog>, native focus trapping, keyboard first
// with full combobox semantics and focus restoration.

import { svgMarkup } from './ui'

type SearchEntry = {
  title: string
  description: string
  group: string
  href: string
  icon: string
  keywords: string
}

const GROUP_ORDER = ['Pages', 'Documentation', 'Components', 'Resources']

function readEntries(): SearchEntry[] {
  const node = document.getElementById('sg-search-data')
  if (!node?.textContent) return []
  try {
    return JSON.parse(node.textContent) as SearchEntry[]
  } catch {
    return []
  }
}

function score(entry: SearchEntry, query: string): number {
  if (!query) return 1
  const title = entry.title.toLowerCase()
  const description = entry.description.toLowerCase()
  const keywords = entry.keywords.toLowerCase()

  const tokens = query.split(/\s+/).filter(Boolean)
  const haystack = `${title} ${description} ${keywords} ${entry.href.toLowerCase()}`
  if (!tokens.every((token) => haystack.includes(token))) return 0

  let value = 1
  if (title === query) value += 120
  else if (title.startsWith(query)) value += 70
  else if (title.includes(query)) value += 44
  if (keywords.includes(query)) value += 22
  if (description.includes(query)) value += 10
  if (entry.group.toLowerCase().includes(query)) value += 4
  return value
}

export function initSearch(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-search-dialog]')
  if (!dialog) return

  const input = dialog.querySelector<HTMLInputElement>('[data-search-input]')
  const results = dialog.querySelector<HTMLElement>('[data-search-results]')
  if (!input || !results) return

  // Update shortcut hint for macOS vs Windows/Linux.
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent)
  document.querySelectorAll<HTMLElement>('[data-search-kbd]').forEach((kbd) => {
    kbd.textContent = isMac ? '⌘K' : 'Ctrl K'
  })

  const all = readEntries()
  let active = 0
  let rendered: HTMLElement[] = []
  let opener: HTMLElement | null = null

  const setActive = (index: number): void => {
    if (rendered.length === 0) {
      active = 0
      input.removeAttribute('aria-activedescendant')
      return
    }
    active = (index + rendered.length) % rendered.length
    rendered.forEach((item, itemIndex) => {
      const selected = itemIndex === active
      item.setAttribute('aria-selected', String(selected))
      if (selected) {
        item.scrollIntoView({ block: 'nearest' })
        input.setAttribute('aria-activedescendant', item.id)
      }
    })
  }

  const render = (): void => {
    const query = input.value.trim().toLowerCase()
    const matched = all
      .map((entry) => ({ entry, value: score(entry, query) }))
      .filter((item) => item.value > 0)
      .sort((a, b) => {
        const group = GROUP_ORDER.indexOf(a.entry.group) - GROUP_ORDER.indexOf(b.entry.group)
        return group !== 0 ? group : b.value - a.value
      })

    results.replaceChildren()
    rendered = []

    if (matched.length === 0) {
      input.removeAttribute('aria-activedescendant')
      const empty = document.createElement('div')
      empty.className = 'cmdk__empty'
      empty.textContent = query ? `No results for “${input.value.trim()}”` : 'Start typing to search the material.'
      results.append(empty)
      return
    }

    let currentGroup = ''
    matched.slice(0, 64).forEach(({ entry }, index) => {
      if (entry.group !== currentGroup) {
        currentGroup = entry.group
        const label = document.createElement('div')
        label.className = 'cmdk__group'
        label.textContent = currentGroup
        results.append(label)
      }

      const item = document.createElement('a')
      item.className = 'cmdk__item'
      item.id = `cmdk-result-${index}`
      item.href = entry.href
      item.setAttribute('role', 'option')
      item.setAttribute('aria-selected', 'false')

      const icon = document.createElement('span')
      icon.innerHTML = svgMarkup(entry.icon, 15)
      const title = document.createElement('span')
      title.textContent = entry.title
      const meta = document.createElement('small')
      meta.textContent = entry.description

      item.append(icon.firstElementChild ?? icon, title, meta)
      item.addEventListener('pointerenter', () => setActive(rendered.indexOf(item)))
      item.addEventListener('focus', () => setActive(rendered.indexOf(item)))
      item.addEventListener('click', () => close(false))

      results.append(item)
      rendered.push(item)
    })

    setActive(0)
  }

  const open = (trigger?: HTMLElement | null): void => {
    if (dialog.open) return
    opener = trigger ?? (document.activeElement as HTMLElement | null)
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    document.documentElement.classList.add('search-open')
    input.setAttribute('aria-expanded', 'true')
    input.value = ''
    render()
    requestAnimationFrame(() => input.focus({ preventScroll: true }))
  }

  const close = (restoreFocus = true): void => {
    if (!dialog.open) return
    if (typeof dialog.close === 'function') dialog.close()
    else dialog.removeAttribute('open')
    document.documentElement.classList.remove('search-open')
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
    if (restoreFocus && opener && opener.isConnected) {
      opener.focus({ preventScroll: true })
    }
    opener = null
  }

  document.querySelectorAll<HTMLElement>('[data-search-open]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault()
      open(trigger)
    })
  })

  input.addEventListener('input', render)

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive(active + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive(active - 1)
    } else if (event.key === 'Enter') {
      if (rendered.length === 0) return
      event.preventDefault()
      rendered[active]?.click()
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActive(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActive(rendered.length - 1)
    }
  })

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close()
  })

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('search-open')
    input.setAttribute('aria-expanded', 'false')
  })

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault()
    close()
  })

  document.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement
    const typing =
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      if (dialog.open) close()
      else open()
      return
    }

    if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault()
      open()
    }
  })
}
