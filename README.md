# Sea Glass UI

**An interface you can feel.**

Sea Glass UI is a tactile CSS design system built from directional light, three-layer procedural SVG frost, and real damped-spring physics — **14.8 KB** of pure CSS (12.6 KB minified), zero runtime dependencies, and no images.

**Live site & handbook:** https://danielsolo707.github.io/sea-glass-ui/

---

## Highlights

- **Eight-layer optical material (`.sg`)** — cursor-tracked specular catchlight, milky subsurface haze, 170° pigment gradients, colored caustic light bleed, four-pass outer shadows, tumbled inset bevels, three inline SVG turbulence frost fields, and asymmetric hand-tumbled pebble radii. No `backdrop-filter` required.
- **Three curated rooms · 36/36 WCAG AA** — `sea` (warm limestone & coastal mint), `dune` (sun-baked travertine & terracotta), and `mineral` (architectural cool mist & glacier sky), plus **Dusk** twilight mode (`data-sg-mode="dusk"`). Every pigment ink is build-verified to ≥ 4.5:1 against both gradient stops (lowest ratio `4.93:1`).
- **Four damped-spring presets** — second-order springs sampled into CSS `linear()` curves (`--sg-spring-snap`, `--sg-spring-pop`, `--sg-spring-soft`, `--sg-spring-wob`) with automatic `prefers-reduced-motion` collapse.
- **Fifteen documented components** — Button, Toggle, Switch, Segmented control, Slider, Chips, Search & AI, Tabs, Nav pill, Media player, Toast, FAB speed-dial, Card, Dialog, and Theme switcher.
- **Live Theme Studio** — spotlight and edit all 12 semantic pigment slots live, auto-fix WCAG AA ink contrast in one click, and copy or download CSS `[data-theme]`, Tailwind v4 `@theme`, or JSON tokens.
- **Built for AI & agents** — ships `/llms.txt`, `/llms-full.txt`, `/registry.json`, `/SKILL.md`, and per-page `.md` mirrors.

---

## Quick Start

Sea Glass needs no build step and works with plain HTML, React, Vue, Svelte, or Astro.

### 1. Link the stylesheets

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/danielsolo707/sea-glass-ui@main/public/sea-glass.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/danielsolo707/sea-glass-ui@main/public/sea-glass-components.css" />
```

Or copy `public/sea-glass.css` (14.8 KB) and `public/sea-glass-components.css` (41.8 KB) directly into your project.

### 2. Set the room on `<html>`

```html
<html lang="en" data-theme="sea" data-sg-mode="day">
  <!-- Themes: sea | dune | mineral -->
  <!-- Modes:  day | dusk -->
</html>
```

### 3. Compose a glass surface

```html
<button class="sg sg--mint sg--button sg--ripple g-btn" type="button">
  Save changes
</button>
```

---

## Curated Rooms

| Theme | Attribute | Atmosphere |
| --- | --- | --- |
| **Sea glass** | `data-theme="sea"` | Cool coastal mint, sunset coral & honey amber on warm limestone (`#f2f2ef`) |
| **Dune glass** | `data-theme="dune"` | Sun-baked terracotta, olive sage & travertine clay on warm linen (`#f5efe6`) |
| **Mineral glass** | `data-theme="mineral"` | Architectural glacier sky, muted eucalyptus & quartz on cool mist (`#edf1f6`) |

Add `data-sg-mode="dusk"` on `<html>` or any subtree to switch into the warm twilight room (`#171512`).

---

## Local Development

```bash
git clone https://github.com/danielsolo707/sea-glass-ui.git
cd sea-glass-ui
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run css` | Compiles `sea-glass.css` and `sea-glass-components.css` (+ minified builds) from templates and `src/data/themes.mjs` |
| `npm run dev` | Regenerates CSS and starts the Astro dev server |
| `npm run check` | Runs `astro check` TypeScript & template diagnostics |
| `npm run build` | Builds the static site and runs `scripts/verify-build.mjs` (36/36 WCAG AA, broken links, duplicate IDs, nested interactive checks) |
| `npm run preview` | Serves the production build locally |

---

## Project Structure

```text
├── public/
│   ├── sea-glass.css                 # Generated core material (14.8 KB)
│   ├── sea-glass.min.css             # Minified core material (12.6 KB)
│   ├── sea-glass-components.css      # Generated 15 component recipes (41.8 KB)
│   └── sea-glass-components.min.css  # Minified component recipes (36.5 KB)
├── scripts/
│   ├── build-css.mjs                 # CSS generator & minifier
│   └── verify-build.mjs              # Automated WCAG AA, link & a11y build verifier
├── src/
│   ├── components/                   # Site chrome & 15 live component demos
│   ├── content/SKILL.md              # Agent implementation specification
│   ├── data/                         # themes.mjs, components.ts, docs.ts, site.ts
│   ├── layouts/                      # Base.astro & DocLayout.astro
│   ├── pages/                        # Site routes + .md, llms.txt & registry.json endpoints
│   ├── scripts/                      # Light engine, spring interactions, theme & studio controllers
│   └── styles/                       # Core templates & site stylesheets
└── .github/workflows/deploy.yml      # Automated GitHub Pages CI/CD
```

---

## License

MIT © [Daniel](https://github.com/danielsolo707)
