// Global site data shared by the chrome, search, feeds and generated markdown.

export const SITE = {
  name: 'Sea Glass UI',
  shortName: 'Sea Glass',
  version: '1.0.0',
  license: 'MIT',
  tagline: 'An interface you can feel.',
  description:
    'A tactile UI material made of light, frost and spring physics. Tumbled pastel glass in pure CSS — twelve pigments, three distinct rooms, zero dependencies and no images.',
  author: 'Daniel',
  authorHandle: 'danielsolo707',
  repo: 'https://github.com/danielsolo707/sea-glass-ui',
  url: 'https://danielsolo707.github.io/sea-glass-ui/',
  cssSize: '14.8 KB',
  updated: '2026-12-16',
}

export const PILLARS = [
  {
    name: 'Directional catchlight',
    text: 'A specular hotspot that moves with the pointer, so every piece has a light source.',
    slot: 'mint',
  },
  {
    name: 'Milky subsurface haze',
    text: 'A wide inner glow keeps the middle soft while the edges stay saturated.',
    slot: 'blue',
  },
  {
    name: 'Pigment body',
    text: 'A 170° gradient from pale to rich inside one hue family — never a flat fill.',
    slot: 'coral',
  },
  {
    name: 'Caustic light bleed',
    text: 'Colored light escapes beneath the piece and lands on the tabletop.',
    slot: 'amber',
  },
  {
    name: 'Three-stage shadows',
    text: 'Contact, direction and ambient penumbra, tinted toward the glass ink.',
    slot: 'gray',
  },
  {
    name: 'Tumbled bevel',
    text: 'A soft sunlit rim plus a luminous far-side inset reads as thickness, not border.',
    slot: 'teal',
  },
  {
    name: 'Procedural frost',
    text: 'Three inline SVG turbulence layers — glitter, tooth and cloud — at 54% opacity.',
    slot: 'magenta',
  },
  {
    name: 'Pebble geometry',
    text: 'Asymmetric radii and real damped springs make the shape feel hand-tumbled.',
    slot: 'green',
  },
]

export const SPRINGS = [
  {
    token: '--sg-spring-snap',
    name: 'Snap',
    zeta: '0.72',
    omega: '24',
    duration: '360ms',
    use: 'Overlays, search height, puck settle',
    color: 'mint',
  },
  {
    token: '--sg-spring-pop',
    name: 'Pop',
    zeta: '0.50',
    omega: '21',
    duration: '580ms',
    use: 'Button release, chips, FAB items, toast',
    color: 'coral',
  },
  {
    token: '--sg-spring-soft',
    name: 'Soft',
    zeta: '0.86',
    omega: '15',
    duration: '480ms',
    use: 'Shadow depth, layout, theme fades',
    color: 'blue',
  },
  {
    token: '--sg-spring-wob',
    name: 'Wobble',
    zeta: '0.38',
    omega: '26',
    duration: '640ms',
    use: 'Album art, playful one-shots',
    color: 'amber',
  },
]

export const CHANGELOG = [
  {
    version: '1.0.0',
    date: 'December 16, 2026',
    title: 'First light',
    summary:
      'The material, the components, the documentation and the studio all ship together. This is the first public release of Sea Glass as a design system rather than a single demo.',
    added: [
      'The core material: `.sg`, twelve pigments, three curated rooms (Sea, Dune, Mineral) and the full eight-layer optical stack.',
      'Four damped spring presets sampled into CSS `linear()`, with cubic-bezier fallbacks.',
      'Fifteen documented components — including Switch, Tabs and native Dialog — each with live Preview/Code tabs and accessibility contracts.',
      'Theme Studio: edit all 36 pigment tokens and 3 room colours with live WCAG health, 1-click Auto-fix contrast, live 12-slot matrix and CSS / Tailwind v4 / JSON export.',
      'Dusk mode and Aimable Flashlight spotlight with dynamic proximity glow.',
      '`llms.txt`, `llms-full.txt`, `registry.json`, `SKILL.md` and per-page Markdown.',
    ],
    changed: [
      'Class prefix moved from `.glass` to `.sg` so the material can coexist with other systems.',
      'Themes now expose `--sg-page`, `--sg-warm` and `--sg-handle` alongside the twelve slots.',
      'Motion tokens, grain layers and shadow stages are documented as public API.',
    ],
    fixed: [
      'Invisible popover items no longer receive focus; the FAB and search use `inert`-safe visibility.',
      'All decorative glass is hidden from assistive technology.',
      'Every interactive component has a visible focus ring and a keyboard path.',
    ],
  },
]

export const ROADMAP = [
  'React and Vue wrappers that keep the same CSS as the source of truth.',
  'An RTL foundation for Persian and Arabic interfaces.',
  'More components: command menus, date strips, popovers and a signature pad.',
  'Automated contrast and reduced-motion checks in CI.',
  'A Figma library generated from the same 36 tokens.',
]

export const RESOURCES = [
  { label: 'sea-glass.css', href: '/sea-glass.css', note: '14.8 KB' },
  { label: 'sea-glass.min.css', href: '/sea-glass.min.css', note: '12.6 KB' },
  { label: 'registry.json', href: '/registry.json', note: 'Component index' },
  { label: 'llms.txt', href: '/llms.txt', note: 'AI-ready index' },
  { label: 'llms-full.txt', href: '/llms-full.txt', note: 'Everything, one file' },
  { label: 'SKILL.md', href: '/SKILL.md', note: 'Agent instructions' },
]

export const HERO_WAVE = [0.18, 0.4, 0.62, 0.34, 0.78, 0.5, 0.92, 0.66, 0.4, 0.74, 0.52, 0.88, 0.6, 0.32, 0.7, 0.46, 0.84, 0.58, 0.36, 0.68, 0.48, 0.9, 0.56, 0.3, 0.64, 0.42, 0.76]
