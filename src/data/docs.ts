// Long-form documentation. One typed source of truth for pages, search,
// Markdown exports and llms-full.txt.
// 8 cohesive, zero-overlap chapters:
//   Getting started: introduction, installation, usage
//   Foundations:     light (Light & frost), themes, motion (Motion & sound), accessibility, ai

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h2'; text: string; id?: string }
  | { t: 'h3'; text: string; id?: string }
  | { t: 'ul'; items: string[] }
  | { t: 'ol'; items: string[] }
  | { t: 'quote'; text: string; cite?: string }
  | { t: 'code'; lang: string; code: string; title?: string }
  | { t: 'callout'; tone: 'tip' | 'note' | 'warn'; title?: string; text: string }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'demo'; name: string; caption?: string }
  | { t: 'dl'; items: Array<[string, string]> }

export type DocPage = {
  slug: string
  section: 'Getting started' | 'Foundations'
  navTitle: string
  title: string
  description: string
  lede?: string
  blocks: Block[]
}

const pointerLight = `// One light for the whole page. Cheap, and it never fights scrolling.
const pieces = [...document.querySelectorAll('.sg')];
let targetX = 6, targetY = 10, x = 6, y = 10;

addEventListener('pointermove', (event) => {
  const dx = event.clientX / innerWidth - 0.5;
  const dy = event.clientY / innerHeight - 0.5;
  targetX = 6 - dx * 12;
  targetY = 10 - dy * 16;
});

(function frame() {
  x += (targetX - x) * 0.14;
  y += (targetY - y) * 0.14;
  for (const piece of pieces) {
    piece.style.setProperty('--sg-sx', x.toFixed(2));
    piece.style.setProperty('--sg-sy', y.toFixed(2));
  }
  requestAnimationFrame(frame);
})();`

const ripple = `document.addEventListener('pointerdown', (event) => {
  const surface = event.target.closest('.sg--ripple');
  if (!surface) return;

  const box = surface.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'sg-ripple';
  ripple.style.left = (event.clientX - box.left) + 'px';
  ripple.style.top = (event.clientY - box.top) + 'px';
  surface.append(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
});`

const themeWave = `function applyTheme(id, origin) {
  const pieces = [...document.querySelectorAll('.sg')];
  for (const piece of pieces) {
    const box = piece.getBoundingClientRect();
    const distance = Math.hypot(
      box.x + box.width / 2 - origin.x,
      box.y + box.height / 2 - origin.y
    );
    piece.style.setProperty('--sg-td', Math.min(distance * 0.35, 480) + 'ms');
  }

  document.documentElement.dataset.theme = id;

  setTimeout(() => {
    for (const piece of pieces) piece.style.removeProperty('--sg-td');
  }, 1700);
}`

export const DOCS: DocPage[] = [
  {
    slug: 'introduction',
    section: 'Getting started',
    navTitle: 'Introduction',
    title: 'Light, held in glass.',
    description:
      'Sea Glass is a tactile interface material built from light, frost and spring physics. Pure CSS, no runtime, no images.',
    blocks: [
      {
        t: 'p',
        text: 'Most glass interfaces are a blur and a white border. Sea Glass models the physics instead: a specular catchlight that moves, pigment that diffuses through the body, colored light that escapes onto the table, a frosted bevel that reads as thickness, and motion that settles like a real object.',
      },
      {
        t: 'p',
        text: 'Version 1.0 turns the original concept scene into a complete system: a **14.8 KB core material file**, twelve semantic pigments, three curated rooms (36/36 WCAG AA), four damped spring presets, fifteen documented components and a live Theme Studio. Every visual on this site is produced by the same CSS you can download.',
      },
      {
        t: 'callout',
        tone: 'note',
        title: 'An independent material',
        text: 'Sea Glass is an independent, Material 3 Expressive-inspired aesthetic. It is not affiliated with Google, Apple or any other UI library. The material is MIT licensed and free for commercial work.',
      },
      { t: 'h2', text: 'The eight optical pillars' },
      {
        t: 'p',
        text: 'Remove any one of these and the illusion collapses into generic glassmorphism. They are not decoration — each one answers a question about how light behaves on a frosted, hand-tumbled surface.',
      },
      {
        t: 'ul',
        items: [
          '**Directional specular catchlight** — a hard white hotspot, offset toward the shared light source.',
          '**Milky subsurface haze** — a wide centered bloom that keeps the middle soft.',
          '**Pigment body gradient** — one hue family, pale at the top and rich at the bottom.',
          '**Colored caustic bleed** — translucent color cast beneath the piece, onto the tabletop.',
          '**Three-stage shadows** — contact, direction and ambient, tinted toward the glass ink.',
          '**Tumbled bevel and thickness** — a sunlit rim plus a luminous far-side inset.',
          '**Three-layer procedural frost** — sparkle, tooth and cloud, all inline SVG.',
          '**Pebble geometry and spring motion** — asymmetric radii and real damped springs.',
        ],
      },
      { t: 'h2', text: 'Design rules' },
      {
        t: 'quote',
        text: 'Do not simplify the shadow stack, do not replace linear() springs with generic ease-in-out, and do not omit the @property registrations or the three-layer grain. Removing any one of these breaks the physical frosted-pebble illusion.',
        cite: 'The Sea Glass specification',
      },
      {
        t: 'table',
        head: ['Do', 'Don\u2019t'],
        rows: [
          ['Use two or three pigments per view', 'Use all twelve as a palette showcase'],
          ['Space pieces at least 10px so shadows can land', 'Tile glass edge to edge'],
          ['Move one shared light source smoothly (0.14 lerp)', 'Attach a separate light listener to every piece'],
          ['Frost the surface with inline SVG grain', 'Blur text or rely on heavy `backdrop-filter`'],
          ['Let springs overshoot once and settle', 'Use infinite decorative bouncing'],
          ['Keep ink provided by the theme token', 'Invent custom light text colors on pastel glass'],
        ],
      },
      { t: 'h2', text: 'What is in the box' },
      {
        t: 'table',
        head: ['Piece', 'What it does', 'Size'],
        rows: [
          ['`sea-glass.css`', 'Tokens, three curated themes, the material, shape and motion utilities', '14.8 KB'],
          ['`sea-glass-components.css`', 'Fifteen copy-paste component recipes', '41.8 KB'],
          ['`SKILL.md`', 'A complete spec an AI agent can build from', '18 KB'],
          ['`registry.json`', 'Machine-readable index of every component and token', '< 5 KB'],
          ['Docs + Markdown', 'Eight handbook chapters, live labs and `.md` mirrors', '—'],
        ],
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Start where you are',
        text: 'Want the look in 30 seconds? Read [Installation](/docs/installation/) and [Usage & grammar](/docs/usage/). Want the physics? Dive into [Light & frost](/docs/light/) and [Motion & springs](/docs/motion/). Using a coding agent? Point it at `/llms.txt`.',
      },
    ],
  },
  {
    slug: 'installation',
    section: 'Getting started',
    navTitle: 'Installation',
    title: 'Two files. No build.',
    description:
      'Sea Glass is distributed as plain CSS. Drop it in, set two attributes, and you are done — no package manager, no runtime, no fonts required.',
    blocks: [
      {
        t: 'p',
        text: 'The material depends on nothing. It uses modern CSS — registered custom properties, `color-mix()`, `linear()` easing and inline SVG data URIs — with no JavaScript runtime required to render the glass.',
      },
      { t: 'h2', text: '1. Link the stylesheets' },
      {
        t: 'code',
        lang: 'html',
        title: 'index.html',
        code: `<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/danielsolo707/sea-glass-ui@v1.0.0/public/sea-glass.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/danielsolo707/sea-glass-ui@v1.0.0/public/sea-glass-components.css">`,
      },
      {
        t: 'p',
        text: 'The first file is the core material. The second is optional: fifteen component recipes built on top of it. If you prefer to own the code, download both files and commit them directly to your repository.',
      },
      {
        t: 'callout',
        tone: 'warn',
        title: 'Pin the version',
        text: 'Use a release tag such as `@v1.0.0`, not `@main`. The material is stable, while recipes evolve over time.',
      },
      { t: 'h2', text: '2. Set the room' },
      {
        t: 'p',
        text: 'A theme is a set of 36 pigment tokens plus three room colours. A mode is the ambient room around them. Set both on `<html>` so the page background, text and controls agree.',
      },
      {
        t: 'code',
        lang: 'html',
        title: 'The two attributes',
        code: `<html lang="en" data-theme="sea" data-sg-mode="day">
  ...
</html>

<!-- other built-in rooms -->
<html data-theme="dune">     <!-- terracotta, olive & travertine -->
<html data-theme="mineral">  <!-- glacier sky, eucalyptus & quartz -->

<!-- warm twilight room (optional) -->
<html data-theme="sea" data-sg-mode="dusk">`,
      },
      { t: 'h2', text: '3. Add a piece of glass' },
      {
        t: 'code',
        lang: 'html',
        title: 'A button, in full',
        code: `<button class="sg sg--mint sg--button sg--ripple g-btn" type="button">
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
    <path d="M5 12.5 10 17.5 19 7"/>
  </svg>
  Save changes
</button>`,
      },
      {
        t: 'p',
        text: 'That is the whole API surface: `sg` for the material, `sg--mint` for the pigment, `sg--button` for the press physics and `sg--ripple` for the caustic touch. `g-btn` supplies layout from the optional recipe file.',
      },
      { t: 'h2', text: 'What you get' },
      {
        t: 'table',
        head: ['Layer', 'Details'],
        rows: [
          ['Material', '`.sg`, 12 pigment classes, 3 depth utilities, 2 shape utilities'],
          ['Themes', '3 curated rooms × 12 slots × 3 values = 108 verified color tokens'],
          ['Motion', '4 spring `linear()` curves, standard easings, reduced-motion handling'],
          ['Frost', '3 inline SVG turbulence textures'],
          ['Recipes', '15 components: Button, Toggle, Switch, Segmented, Slider, Chips, Search & AI, Tabs, Nav pill, Media player, Toast, FAB, Card, Dialog, Theme switcher'],
        ],
      },
      { t: 'h2', text: 'Browser support' },
      {
        t: 'table',
        head: ['Browser', 'Minimum', 'Notes'],
        rows: [
          ['Chrome / Edge', '111', 'Full support, including `linear()` springs'],
          ['Safari', '16.4', 'All features; `@property` supported from 16.4'],
          ['Firefox', '128', 'All features; `linear()` from 112'],
          ['Older browsers', 'Graceful', 'Falls back to cubic-bezier springs and solid pigment fills'],
        ],
      },
      {
        t: 'p',
        text: 'Sea Glass deliberately avoids `backdrop-filter` for the core material. Blurring behind every control is GPU-heavy and unpredictable; procedural frost stays crisp and fast even on mid-range mobile devices.',
      },
      { t: 'h2', text: 'Local development' },
      {
        t: 'code',
        lang: 'bash',
        title: 'This site',
        code: `git clone https://github.com/danielsolo707/sea-glass-ui.git
cd sea-glass-ui
npm install
npm run dev -- --host`,
      },
      {
        t: 'p',
        text: 'The build compiles `sea-glass.css` and `sea-glass-components.css` from `src/styles/sea-glass.template.css`, `src/styles/sea-glass.components.template.css` and `src/data/themes.mjs` before every dev server and production build.',
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Using React, Vue or Svelte',
        text: 'There is no wrapper lock-in. Pass the same classes (`className` in React) and wire up the tiny optional ripple and pointer-light helpers from [Usage & grammar](/docs/usage/).',
      },
    ],
  },
  {
    slug: 'usage',
    section: 'Getting started',
    navTitle: 'Usage & grammar',
    title: 'A class grammar, not a framework.',
    description:
      'Five decisions make a Sea Glass element: surface, pigment, shape, depth and behavior. The rest is your layout.',
    blocks: [
      {
        t: 'p',
        text: 'The material is intentionally composable. There is no provider, no configuration object and no build step. Describe the object with classes and CSS custom properties; the material handles the optics.',
      },
      { t: 'h2', text: 'The five parts' },
      {
        t: 'code',
        lang: 'html',
        title: 'Anatomy',
        code: `<button
  class="sg        <!-- 1. the material -->
         sg--coral  <!-- 2. the pigment -->
         sg--pill   <!-- 3. the shape -->
         sg--raised <!-- 4. the elevation -->
         sg--button <!-- 5. the behavior -->
         sg--ripple">
  New chat
</button>`,
      },
      { t: 'demo', name: 'buttons', caption: 'One material, four pigments. Hover, click or press with a keyboard — light, ripple and shadow all respond.' },
      { t: 'h2', text: 'The twelve pigments' },
      {
        t: 'p',
        text: 'Each pigment is a triple: `--sg-NAME-a`, `--sg-NAME-b` and `--sg-NAME-i` (ink). Every ink passes at least 4.5:1 WCAG AA contrast against both gradient stops across all three rooms.',
      },
      {
        t: 'table',
        head: ['Class', 'Feeling', 'Default use'],
        rows: [
          ['`.sg--blue`', 'Cool periwinkle', 'Search, calm surfaces'],
          ['`.sg--green`', 'Garden green', 'Success, confirmation'],
          ['`.sg--green-soft`', 'Pale leaf', 'Unselected segments, quiet states'],
          ['`.sg--mint`', 'Sea foam', 'Primary actions, the signature'],
          ['`.sg--mint-track`', 'Faded foam', 'Slider tracks, recessed rails'],
          ['`.sg--magenta`', 'Orchid', 'Navigation pills, playful controls'],
          ['`.sg--card`', 'Warm pearl', 'Content cards, media players'],
          ['`.sg--coral`', 'Sunset coral', 'Create, destructive, warm attention'],
          ['`.sg--teal`', 'Deep lagoon', 'Info, listening, cool accents'],
          ['`.sg--amber`', 'Warm honey', 'Media art, highlights, FAB items'],
          ['`.sg--gray`', 'Warm slate', 'Neutral switches, toasts, chrome'],
          ['`.sg--white`', 'Milk', 'Play buttons, pucks, dialogs, overlays'],
        ],
      },
      { t: 'h2', text: 'Shape and depth' },
      {
        t: 'table',
        head: ['Utility', 'Effect', 'Typical value'],
        rows: [
          ['`.sg--pill`', 'Fully rounded', '`--sg-r: 999px`'],
          ['`.sg--round`', 'Circle', '`--sg-r: 50%`'],
          ['`.sg--flat`', 'Almost no elevation', '`--sg-d: .55`'],
          ['`.sg--low`', 'Low elevation', '`--sg-d: .75`'],
          ['`.sg--raised`', 'More lift and longer shadows', '`--sg-d: 1.35`'],
        ],
      },
      {
        t: 'p',
        text: 'Set `--sg-r` for the base radius and `--sg-s` for the hand-tumbled wobble. Circles use a subtle `--sg-s` around 0.16; cards use 0.6 to 1 with alternating signs so neighbours feel organic.',
      },
      { t: 'h2', text: 'Press, ripple and pointer light' },
      {
        t: 'p',
        text: 'Adding `sg--button` unlocks hover lift, cushion press and damped spring release. Pair `sg--ripple` with this small delegated listener to grow a caustic ripple from the point of contact:',
      },
      { t: 'code', lang: 'js', title: 'Caustic ripple', code: ripple },
      {
        t: 'p',
        text: 'The two custom properties `--sg-sx` and `--sg-sy` control the light angle and shadow direction for every piece simultaneously:',
      },
      { t: 'code', lang: 'js', title: 'Shared pointer light', code: pointerLight },
      {
        t: 'callout',
        tone: 'tip',
        title: 'One light per page',
        text: 'Never give every component its own pointer listener. A single RAF loop writing `--sg-sx` and `--sg-sy` keeps the whole scene physically coherent.',
      },
      { t: 'h2', text: 'Scoped themes and dusk' },
      {
        t: 'code',
        lang: 'html',
        title: 'Global or subtree scoping',
        code: `<!-- global -->
<html data-theme="dune" data-sg-mode="dusk">

<!-- or scoped to a single preview -->
<div data-theme="mineral" data-sg-mode="day">
  <button class="sg sg--mint sg--button">Scoped glass</button>
</div>`,
      },
      {
        t: 'p',
        text: 'Because themes are inherited custom properties, any subtree can run a different palette or Dusk room without affecting the rest of the document.',
      },
    ],
  },
  {
    slug: 'light',
    section: 'Foundations',
    navTitle: 'Light & frost',
    title: 'One light, eight layers, three grains.',
    description:
      'How Sea Glass models directional light, four-pass shadows, aimable flashlight beams and three-layer inline SVG frost without backdrop-filter.',
    blocks: [
      {
        t: 'p',
        text: 'Sea Glass treats light as a scene property, not a per-component gradient. The specular hotspot, four outer shadow passes, four inner bevel passes and caustic bleed are all computed from `--sg-sx`, `--sg-sy` and elevation `--sg-d`.',
      },
      { t: 'demo', name: 'layers', caption: 'Toggle any of the eight optical layers off. Notice how quickly the surface stops reading as glass.' },
      { t: 'h2', text: 'The light & shape dials' },
      {
        t: 'table',
        head: ['Property', 'Default', 'Range', 'What it changes'],
        rows: [
          ['`--sg-sx`', '`6`', '`-14…14`', 'Horizontal light vector'],
          ['`--sg-sy`', '`10`', '`-18…18`', 'Vertical light vector and shadow length'],
          ['`--sg-d`', '`1`', '`0.42…1.45`', 'Elevation multiplier for all shadow stages'],
          ['`--sg-glow`', '`0`', '`0…1`', 'Extra specular brightness on hover or flashlight proximity'],
          ['`--sg-r`', '`30px`', 'any length', 'Base corner radius'],
          ['`--sg-s`', '`1`', '`-1…1`', 'Asymmetric pebble wobble'],
        ],
      },
      { t: 'h2', text: 'Shadow & bevel anatomy' },
      {
        t: 'p',
        text: 'Every `.sg` element renders four shadow passes beneath the piece and four inset passes inside it:',
      },
      {
        t: 'ul',
        items: [
          '**Contact** — tight 2.5px shadow anchoring the glass to the tabletop.',
          '**Directional** — medium 9px shadow cast along the shared light vector.',
          '**Ambient** — wide 28px penumbra separating the piece from the room.',
          '**Caustic** — 24px colored light bleed tinted with `--sg-b`, proving light passed through.',
          '**Inset bevel** — a sharp sunlit rim, soft rim bloom, luminous far-side thickness and subtle body absorption.',
        ],
      },
      { t: 'h2', text: 'Aimable flashlight' },
      {
        t: 'p',
        text: 'Toggle the flashlight button in the hero or Theme Studio to sweep a warm radial spotlight across the viewport. Pieces near the beam dynamically raise `--sg-glow` and cast deeper shadows away from the pointer.',
      },
      {
        t: 'callout',
        tone: 'warn',
        title: 'Treat spotlight as a moment',
        text: 'A full-screen veil obscures reading. Keep flashlight opt-in, Escape-dismissable and disabled under `prefers-reduced-motion`.',
      },
      { t: 'h2', text: 'Three-layer procedural frost' },
      {
        t: 'p',
        text: 'A smooth blur alone reads as wet plastic. Real sea glass has micro-texture: tiny crystal sparkles catching light, a fine dark tooth breaking up flat gradients, and slow mineral mottling. Sea Glass synthesizes all three with inline SVG `feTurbulence` and `feColorMatrix` — zero external images.',
      },
      { t: 'demo', name: 'frost-lab', caption: 'Adjust grain opacity or isolate each SVG layer. At zero, the surface collapses into a flat gradient.' },
      {
        t: 'table',
        head: ['Layer', 'Frequency', 'Color', 'Role'],
        rows: [
          ['Sparkle (`--sg-grain-w`)', '1.3', 'White, high contrast', 'Micro-crystals catching the light'],
          ['Tooth (`--sg-grain-d`)', '0.92', 'Dark ink, low alpha', 'Breaks banding and adds tactile grip'],
          ['Cloud (`--sg-grain-m`)', '0.012', 'White, soft', 'Large-scale mineral mottling'],
        ],
      },
      {
        t: 'code',
        lang: 'css',
        title: 'Tuning grain per surface',
        code: `:root {
  --sg-grain: 0.54;         /* default tactile frost */
}

.quiet-panel {
  --sg-grain-opacity: 0.22; /* softer on large surfaces */
}

[data-sg-mode="dusk"] .sg::after {
  --sg-grain-opacity: 0.38; /* calmer noise in twilight */
}`,
      },
      {
        t: 'callout',
        tone: 'note',
        title: 'Why inline SVG instead of backdrop-filter?',
        text: 'Inline SVG data URIs add ~3 KB before gzip, never fail to load, scale crisply on 3× displays and rasterize once per element size — avoiding the mobile frame drops caused by stacking dozens of live `backdrop-filter` blurs.',
      },
    ],
  },
  {
    slug: 'themes',
    section: 'Foundations',
    navTitle: 'Themes & pigments',
    title: 'Three rooms, thirty-six colors.',
    description:
      'Three distinct rooms — Sea, Dune and Mineral — built on the exact same twelve semantic slots. Switching is a radial cross-fade, not a reload.',
    blocks: [
      {
        t: 'p',
        text: 'Every room provides the exact same twelve semantic slots, so no component ever hard-codes a colour. Change `data-theme` and the entire surface vocabulary — glass, caustics, shadows, ink and room — shifts together.',
      },
      { t: 'demo', name: 'theme-lab', caption: 'Pick a room. The entire site updates via registered @property transitions.' },
      { t: 'h2', text: 'The three rooms' },
      {
        t: 'table',
        head: ['Theme', 'Room', 'Signature'],
        rows: [
          ['`sea`', 'Warm limestone `#f2f2ef`', 'Cool coastal mint, sunset coral and honey amber'],
          ['`dune`', 'Warm linen `#f5efe6`', 'Sun-baked terracotta, olive sage and travertine clay'],
          ['`mineral`', 'Cool mist `#edf1f6`', 'Architectural glacier sky, muted eucalyptus and quartz'],
        ],
      },
      { t: 'h2', text: 'The token contract' },
      {
        t: 'table',
        head: ['Token', 'Example', 'Purpose'],
        rows: [
          ['`--sg-mint-a`', '`#d7f8f2`', 'Top stop of the 170° pigment gradient'],
          ['`--sg-mint-b`', '`#aee9e0`', 'Bottom stop, caustic bleed and far bevel'],
          ['`--sg-mint-i`', '`#0d5957`', 'Text ink and tinted shadow anchor'],
          ['`--sg-page`', '`#f2f2ef`', 'Base page surface for the room'],
          ['`--sg-warm`', '`#ebd8c2`', 'Ambient warm atmospheric wash'],
          ['`--sg-handle`', '`#45c9c1`', 'Accent handle for sliders and active rails'],
        ],
      },
      { t: 'h2', text: 'Export tokens', id: 'export-tokens' },
      {
        t: 'p',
        text: 'Inspect or copy any curated room as plain CSS `[data-theme]`, Tailwind v4 `@theme` variables or structured JSON tokens. Every hex value is rendered with its live swatch.',
      },
      { t: 'demo', name: 'theme-export', caption: 'Switch rooms or output formats — copy directly or download the file.' },
      { t: 'h2', text: 'Radial theme wave' },
      { t: 'code', lang: 'js', title: 'Distance-staggered theme transition', code: themeWave },
      {
        t: 'p',
        text: 'Each `.sg` piece receives a `--sg-td` delay proportional to its distance from the click origin. Registered `@property --sg-a` and `--sg-b` colors interpolate smoothly in CSS instead of snapping.',
      },
      { t: 'h2', text: 'Dusk mode' },
      {
        t: 'p',
        text: 'Dusk is a warm twilight room (`#171512`), not pitch black. The glass retains its frosted pastel identity while shadows deepen and grain softens to `0.38`. Apply `data-sg-mode="dusk"` on `<html>` or any isolated container.',
      },
      {
        t: 'code',
        lang: 'css',
        title: 'Dusk adjustments',
        code: `[data-sg-mode="dusk"] {
  --page: #171512;
  --ink: #f2ecdf;
  --panel: rgba(255, 255, 255, 0.06);
}

[data-sg-mode="dusk"] .sg {
  --sg-sh: color-mix(in srgb, var(--sg-ink) 46%, #241a14);
}

[data-sg-mode="dusk"] .sg::after {
  --sg-grain-opacity: 0.38;
}`,
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Build your own & verify contrast',
        text: 'Open [Theme Studio](/themes/) to spotlight and edit any pigment live with 1-click Auto-fix contrast — or inspect the full 36/36 verification matrix in [Accessibility](/docs/accessibility/).',
      },
    ],
  },
  {
    slug: 'motion',
    section: 'Foundations',
    navTitle: 'Motion & springs',
    title: 'Motion with mass.',
    description:
      'Four damped-spring responses sampled into CSS linear() curves. Hover, press and settle with a documented physical model.',
    blocks: [
      {
        t: 'p',
        text: 'Sea Glass replaces generic `ease-in-out` curves with real second-order spring physics. Each response is sampled into 37 points and compiled into CSS `linear()` easing, so interactions overshoot softly and settle with genuine weight.',
      },
      { t: 'demo', name: 'spring-lab', caption: 'Run each spring. The ball travels the same distance — only stiffness and damping change.' },
      { t: 'h2', text: 'The four spring presets' },
      {
        t: 'table',
        head: ['Token', 'Damping ζ', 'Angular ω', 'Duration', 'Use'],
        rows: [
          ['`--sg-spring-snap`', '0.72', '24', '360ms', 'Overlays, dialogs, drawer height, puck settle'],
          ['`--sg-spring-pop`', '0.50', '21', '580ms', 'Button release, switches, chips, FAB, toast'],
          ['`--sg-spring-soft`', '0.86', '15', '480ms', 'Shadow depth and subtle layout shifts'],
          ['`--sg-spring-wob`', '0.38', '26', '640ms', 'Album art and deliberate playful accents'],
        ],
      },
      { t: 'h2', text: 'Asymmetric press & choreography' },
      {
        t: 'code',
        lang: 'css',
        title: 'Fast press, springy release',
        code: `.sg {
  transition:
    scale var(--sg-t-pop) var(--sg-spring-pop),
    translate var(--sg-t-pop) var(--sg-spring-pop),
    border-radius var(--sg-t-pop) var(--sg-spring-pop);
}

.sg--button:hover {
  scale: 1.038;
  translate: 0 -2.5px;
}

.sg--button:active {
  scale: 0.96 0.91;
  translate: 0 1.5px;
  transition-duration: 0.1s; /* press is immediate; release carries momentum */
}`,
      },
      {
        t: 'ul',
        items: [
          '**Separate transform channels.** Animate `scale`, `translate` and `rotate` independently so hover, press and focus never collide.',
          '**Composable extra transitions.** Recipes append transitions via `--sg-tr-extra` so they never overwrite `.sg`’s spring stack.',
          '**Never use `animation-fill-mode: forwards`.** It freezes transforms and breaks subsequent hover states; use `backwards`.',
          '**Continuous dragging uses a JS spring.** The slider runs a critically-damped spring (`k = 420, ζ = 0.82`) for smooth rubber-band tracking.',
        ],
      },
      { t: 'h2', text: 'Reduced motion' },
      {
        t: 'code',
        lang: 'css',
        title: 'Motion collapses cleanly',
        code: `@media (prefers-reduced-motion: reduce) {
  .sg,
  .sg *,
  .sg *::before,
  .sg *::after {
    transition-duration: 0.01s !important;
    animation-duration: 0.01s !important;
    animation-delay: 0s !important;
  }
}`,
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Test at 0.25×',
        text: 'Slow every transition to 4× duration in devtools. Springs that look good at full speed often reveal a double bounce when slowed down.',
      },
    ],
  },
  {
    slug: 'accessibility',
    section: 'Foundations',
    navTitle: 'Accessibility',
    title: 'Glass, without the barriers.',
    description:
      'Verified 36/36 WCAG AA contrast, visible focus rings in Day and Dusk, honest keyboard contracts for all fifteen components and full reduced-motion support.',
    blocks: [
      {
        t: 'p',
        text: 'Sea Glass is expressive by nature, which makes discipline essential. The rules are simple: the material never owns semantics, every ink token belongs to the verified theme contract, and every interaction has a complete keyboard path.',
      },
      { t: 'h2', text: '36/36 WCAG AA contrast' },
      {
        t: 'p',
        text: 'Every pigment triple is tested automatically at build time against **both** gradient stops (`--sg-*-a` and `--sg-*-b`). All 36 pairs across Sea, Dune and Mineral pass WCAG AA (≥ 4.5:1 for normal text).',
      },
      { t: 'demo', name: 'contrast', caption: 'Live contrast matrix generated from themes.mjs. AA is 4.5:1; AAA is 7:1.' },
      {
        t: 'callout',
        tone: 'note',
        title: 'Contrast is only the floor',
        text: 'Text on glass also sits over subtle grain and a top-left specular catchlight. Keep labels centered or cushioned with generous padding, and avoid custom muted text colors on amber or pink glass.',
      },
      { t: 'h2', text: 'Visible focus in Day and Dusk' },
      {
        t: 'p',
        text: 'Focus rings sit 3px outside the glass bevel so they never blend into the sunlit rim. In Dusk mode, the focus ring automatically switches to a bright luminous outline against the dark room.',
      },
      {
        t: 'code',
        lang: 'css',
        title: 'From the core material',
        code: `.sg--button:focus-visible,
.sg:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--sg-ink) 52%, transparent);
  outline-offset: 3px;
}

[data-sg-mode="dusk"] .sg--button:focus-visible,
[data-sg-mode="dusk"] .sg:focus-visible {
  outline-color: color-mix(in srgb, var(--sg-a) 84%, #ffffff);
}`,
      },
      { t: 'h2', text: 'Keyboard contracts' },
      {
        t: 'table',
        head: ['Component', 'Keys', 'ARIA'],
        rows: [
          ['Button', 'Enter, Space', 'Native `<button>`'],
          ['Toggle', 'Enter, Space', '`aria-pressed`'],
          ['Switch', 'Enter, Space', '`role="switch"`, `aria-checked`'],
          ['Segmented', 'Arrow keys, Home, End', '`role="radiogroup"`, `role="radio"`, `aria-checked`'],
          ['Slider', 'Arrows, Home, End, PageUp/Down', '`role="slider"`, `aria-valuenow`'],
          ['Chips', 'Tab, Enter, Space', '`aria-pressed`'],
          ['Search & AI', 'Enter to submit, Escape to close', '`role="search"`, labelled input'],
          ['Tabs', 'Arrows, Home, End', '`role="tablist"`, `role="tab"`, `aria-selected`, `role="tabpanel"`'],
          ['Nav pill', 'Arrows, Home, End, Enter', 'Roving `tabindex`, `aria-current="page"`'],
          ['Media player', 'Space play/pause, arrows scrub', 'Labelled controls, `aria-pressed`'],
          ['Toast', 'Action focusable; pauses on hover/focus', '`role="status"`, `aria-live="polite"`'],
          ['FAB speed-dial', 'Enter to open, Arrows in menu, Escape to close', '`aria-expanded`, `aria-controls`, `role="menu"`'],
          ['Dialog', 'Focus trapped natively, Escape closes & restores focus', 'Native `<dialog>`, `aria-labelledby`'],
        ],
      },
      { t: 'h2', text: 'Structure & audit checklist' },
      {
        t: 'ol',
        items: [
          'Tab through the page with a screen reader running. Every control announces its name, role and state.',
          'Never nest interactive controls inside an `<a>` tag — card links and live previews stay siblings.',
          'Hide decorative glass with `aria-hidden="true"` and collapsed menus with `visibility: hidden` or `inert`.',
          'Zoom to 200%. No glass surface should clip its label or overlap neighbours.',
          'Enable `prefers-reduced-motion: reduce` and reload. Springs collapse to 0.01s and pointer light stops.',
          'Toggle Dusk mode and verify every border, muted caption and focus ring remains legible.',
        ],
      },
    ],
  },
  {
    slug: 'ai',
    section: 'Foundations',
    navTitle: 'For AI & agents',
    title: 'A design system an agent can read.',
    description:
      'Sea Glass ships machine-readable docs, a component registry, a full Markdown corpus and a SKILL.md written for coding agents.',
    blocks: [
      {
        t: 'p',
        text: 'The showcase is built for people, while the source of truth is clean text. Every page has a Markdown mirror, the component registry is structured JSON, and the complete handbook is concatenated into one plain-text file.',
      },
      { t: 'h2', text: 'The entry points' },
      {
        t: 'table',
        head: ['File', 'Audience', 'Contents'],
        rows: [
          ['`/llms.txt`', 'Agents', 'A compact index with one-line summaries and links'],
          ['`/llms-full.txt`', 'Agents', 'Every guide and component page, concatenated'],
          ['`/registry.json`', 'Tools', 'All 15 components, classes, tokens and accessibility contracts'],
          ['`/SKILL.md`', 'Coding agents', 'The full implementation specification and pitfalls'],
          ['`/docs/<slug>.md`', 'Everyone', 'A Markdown mirror of any handbook chapter'],
          ['`/components/<slug>.md`', 'Everyone', 'A Markdown mirror of any component page'],
        ],
      },
      { t: 'h2', text: 'A prompt that works' },
      {
        t: 'p',
        text: 'Give the agent the material file and one component page rather than a screenshot. The spec is exact enough to compose new surfaces without inventing fragile CSS.',
      },
      {
        t: 'code',
        lang: 'md',
        title: 'prompt.md',
        code: `Read https://danielsolo707.github.io/sea-glass-ui/llms-full.txt.
Build a settings panel using Sea Glass UI.

Constraints:
- Use only sea-glass.css and sea-glass-components.css.
- One pigment per cluster, mint for the primary action.
- No border on .sg elements; no backdrop-filter.
- All motion via --sg-spring-* tokens.
- Keyboard and reduced-motion paths are required.
- Show the final HTML and minimal layout CSS.`,
      },
      { t: 'h2', text: 'The registry' },
      {
        t: 'code',
        lang: 'json',
        title: 'registry.json (excerpt)',
        code: `{
  "name": "sea-glass-ui",
  "version": "1.0.0",
  "license": "MIT",
  "components": [
    {
      "name": "Button",
      "slug": "button",
      "classes": ["sg", "sg--mint", "sg--button", "sg--ripple", "g-btn"],
      "docs": "/components/button/",
      "markdown": "/components/button.md"
    }
  ]
}`,
      },
      { t: 'h2', text: 'The skill' },
      {
        t: 'p',
        text: '`SKILL.md` captures the eight optical layers, the token contract, the full material recipe, interaction patterns and the verification checklist. Drop it directly into an agent’s context window.',
      },
      {
        t: 'callout',
        tone: 'tip',
        title: 'Keep the stack',
        text: 'If an agent offers to replace `linear()` spring curves with `ease-in-out`, simplify the shadow stack or remove the SVG grain, say no. Those three details are the difference between Sea Glass and a flat blurred rectangle.',
      },
      {
        t: 'p',
        text: 'Start with [llms.txt](/llms.txt), load everything via [llms-full.txt](/llms-full.txt), or grab the spec at [SKILL.md](/SKILL.md).',
      },
    ],
  },
]

export const DOC_GROUPS = [
  { label: 'Getting started', slugs: ['introduction', 'installation', 'usage'] },
  { label: 'Foundations', slugs: ['light', 'themes', 'motion', 'accessibility', 'ai'] },
]

export const DOC_MAP = Object.fromEntries(DOCS.map((doc) => [doc.slug, doc]))
