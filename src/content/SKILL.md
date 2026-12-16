---
name: sea-glass-ui
description: Build interfaces with Sea Glass UI — a tactile pastel-glass design language made of light, frost and damped springs. Use when asked to design, implement, review or extend a Sea Glass interface, or when a task calls for glassmorphism with real optical depth.
version: 1.0.0
license: MIT
homepage: https://danielsolo707.github.io/sea-glass-ui/
repository: https://github.com/danielsolo707/sea-glass-ui
---

# Sea Glass UI

Sea Glass is a CSS design language, not a component framework. One glass surface
(`.sg`) plus one pigment class (`sg--mint`) is the whole material. Layout and
interaction are yours; the optics, themes, springs and frost are the system's.

Read this file before writing Sea Glass markup. When a detail is missing, prefer
the live documentation over invention:

- Handbook: https://danielsolo707.github.io/sea-glass-ui/docs/
- Components: https://danielsolo707.github.io/sea-glass-ui/components/
- Full corpus: https://danielsolo707.github.io/sea-glass-ui/llms-full.txt
- Registry: https://danielsolo707.github.io/sea-glass-ui/registry.json

## What makes it Sea Glass

Eight optical layers run on every piece. Removing one turns the material into
generic glassmorphism:

1. **Directional catchlight** — a specular hotspot aimed by `--sg-sx` / `--sg-sy`.
2. **Milky subsurface haze** — a wide inner bloom that softens the middle.
3. **Pigment body** — a 170° gradient from pale to rich inside one hue family.
4. **Caustic light bleed** — coloured light escaping below the piece.
5. **Three-stage shadows** — contact, direction and ambient penumbra.
6. **Tumbled bevel** — a sunlit rim plus a luminous far-side inset.
7. **Procedural frost** — three inline SVG turbulence fields, no image files.
8. **Pebble geometry** — asymmetric radii and damped-spring motion.

The result is pastel, tactile and quietly expensive. It is never flat, never
neon, never a transparent white rectangle with a blur.

## Non-negotiables

- **Prefix:** every public class starts with `sg` (`.sg`, `.sg--mint`, `.sg--button`).
  Component recipes use the shorter `.g-*` prefix only inside this project.
- **No images:** frost, grain, catchlights and shadows are CSS/SVG only.
- **No dependencies:** the material is one CSS file. JavaScript is optional and
  must never be required to read content.
- **Dark ink on pastel glass:** `--sg-*-i` is designed for the glass, not for the
  page. Do not flip it to white in a dark room.
- **Semantic colour only:** components reference slots, never literal hex values.
- **Real controls:** `<button>`, `<input>`, `role="slider"` with keyboard support.
  A `<div>` with a click handler is not a Sea Glass component.
- **Reduced motion is a contract:** springs collapse to near-zero duration and
  nothing may jump position or lose state.
- **Sound is opt-in:** never autoplay. The first explicit gesture enables audio.

## Install

Two files, no build step:

```html
<link rel="stylesheet" href="/sea-glass.css" />
<!-- optional: the twelve component recipes -->
<link rel="stylesheet" href="/sea-glass-components.css" />
```

The material file contains:

- the `.sg` optical stack and pigment classes;
- three curated themes (`sea`, `dune`, `mineral`);
- 36 pigment tokens per theme plus `--sg-page`, `--sg-warm`, `--sg-handle`;
- spring tokens (`--sg-spring-snap|pop|soft|wob`), `linear()` easing and fallbacks;
- reduced-motion rules and `@property` declarations.

Set the theme on the root, or on any subtree:

```html
<html lang="en" data-theme="sea" data-sg-mode="day">
  ...
  <section data-theme="dune">...</section>
</html>
```

Themes are inherited custom properties. A nested `[data-theme]` repaints only
that subtree, which is how previews and the studio isolate palettes.

## The class grammar

```html
<button class="sg sg--mint sg--button sg--ripple g-btn" type="button">
  Save changes
</button>
```

| Token | Meaning |
| --- | --- |
| `sg` | The glass surface: layers, shadows, bevel, frost, pointer light. |
| `sg--mint` | The pigment slot. Also `coral`, `amber`, `blue`, `magenta`, `teal`, `green`, `greenSoft`, `mintTrack`, `card`, `gray`, `white`. |
| `sg--button` | Cursor, press behaviour and text rendering for a control. |
| `sg--ripple` | Adds the pointer ripple (requires the optional ripple JS). |
| `sg--still` | Disables pointer-light movement for decorative pieces. |
| `g-btn` | The button recipe: padding, typography, icon rhythm. |
| `g-btn--sm` / `g-btn--icon` | Size and square-icon variants. |

### Pigment slots

Each slot exposes three values:

```css
--sg-mint-a: #d7f8f2;  /* gradient start, the lit face */
--sg-mint-b: #aee9e0;  /* gradient end, the tumbled body */
--sg-mint-i: #0d5957;  /* ink, tested against both stops */
```

Use the ink for text and icons on that glass. Never mix a mint surface with
coral ink.

### Room tokens

| Token | Use |
| --- | --- |
| `--sg-page` | Page/room background for the active theme. |
| `--sg-warm` | Warm limestone wash behind the page. |
| `--sg-handle` | Slider handle and scrubber accent. |
| `--sg-sx`, `--sg-sy` | Pointer-light direction, written by JS (defaults are valid). |
| `--sg-r` | Corner radius for a piece. Asymmetric radii are the house style. |
| `--sg-td` | Per-piece theme transition delay, used for the radial cascade. |

## Component catalogue

The twelve documented recipes are below. Full markup, states, API tables and
accessibility notes live on each component page. Use the links, not memory.

### 1. Button

```html
<button class="sg sg--mint sg--button sg--ripple g-btn" type="button">
  Save
</button>
<button class="sg sg--white sg--button sg--ripple g-btn g-btn--icon" type="button" aria-label="More">
  <svg aria-hidden="true">...</svg>
</button>
```

Press scales down, release overshoots with `--sg-spring-pop`. Never put a
button inside a button; use a real link when the action navigates.

### 2. Toggle

```html
<button class="sg sg--gray sg--button sg--ripple g-toggle" type="button"
        aria-pressed="false" aria-label="Dusk mode">
  <svg aria-hidden="true">...</svg>
</button>
```

The square becomes a squircle when pressed. `aria-pressed` is the state; CSS
does the rest. Keep the hit area at least 44×44 px (`g-toggle--sm` is 58×58).

### 3. Segmented control

```html
<div class="g-seg" data-seg role="radiogroup" aria-label="Timeframe">
  <button class="sg sg--mint sg--button g-seg__item is-sel" type="button"
          role="radio" aria-checked="true" tabindex="0">Today</button>
  <button class="sg sg--mint sg--button g-seg__item" type="button"
          role="radio" aria-checked="false" tabindex="-1">Week</button>
</div>
```

One selected item, roving tabindex, arrow keys move selection. The selected item
stretches; the rest compress.

### 4. Slider

```html
<div class="g-slider" data-slider role="slider" tabindex="0"
     aria-label="Brightness" aria-valuemin="0" aria-valuemax="100"
     aria-valuenow="72" style="--v: 72">
  <div class="sg sg--mint-track g-slider__track" aria-hidden="true"></div>
  <div class="sg sg--mint g-slider__fill" aria-hidden="true">...</div>
  <div class="g-slider__handle" aria-hidden="true"></div>
</div>
```

`--v` is the percentage. Arrow keys step 1, Shift+Arrow 10, Home/End jump.
Pointer capture is required for dragging; announce the value with
`aria-valuetext` when the unit matters.

### 5. Chips

```html
<div class="g-chips" role="group" aria-label="Filters">
  <button class="g-chip" type="button" aria-pressed="true">Sea glass</button>
  <button class="g-chip" type="button" aria-pressed="false">Tidal</button>
</div>
```

Filter chips toggle. A chip that navigates is an `<a>`, not a pressed button.
The 45 ms cascade is a one-shot entrance, not a loop.

### 6. Search + AI

```html
<div class="g-search sg sg--blue" data-search data-answer="...">
  <div class="g-search__row">
    <svg class="g-search__icon" aria-hidden="true">...</svg>
    <label class="visually-hidden" for="ask">Ask a question</label>
    <input class="g-search__input" id="ask" type="search" placeholder="Search or ask anything" />
    <button class="g-search__ai" type="button" data-search-ai aria-expanded="false">AI Mode</button>
  </div>
  <div class="g-search__suggest">...</div>
  <div class="g-search__reply" data-search-reply aria-live="polite" aria-busy="false">
    <div class="g-search__q" data-search-q></div>
    <div class="g-search__a" data-search-a></div>
  </div>
</div>
```

The field unfolds into an answer surface. Stream at ~46 ms per word in the demo;
in production stream from your model and keep the stop control available.
Announce with `aria-live="polite"` and set `aria-busy` while streaming.

### 7. Nav pill

```html
<div class="g-nav sg sg--magenta" data-nav role="group" aria-label="Primary">
  <span class="g-nav__puck sg sg--white sg--still" aria-hidden="true"></span>
  <button class="g-nav__btn is-sel" type="button" data-nav-item aria-label="Home" aria-current="page">...</button>
  <button class="g-nav__btn" type="button" data-nav-item aria-label="Search">...</button>
</div>
```

The puck glides with a 1.16 / 0.84 squash. It is measured from the selected
button, so re-measure after fonts load or layout changes. Use `aria-current="page"`
for navigation; a tablist is a different pattern.

### 8. Media player

```html
<div class="g-media sg sg--card" data-media data-track="0">
  <div class="g-media__top">...</div>
  <div class="g-media__scrub" data-media-scrub role="slider" tabindex="0"
       aria-label="Playback position" aria-valuemin="0" aria-valuemax="204"
       aria-valuenow="37">
    <span data-media-elapsed>0:37</span>
    <div class="g-media__wave">
      <svg viewBox="0 0 314 28" preserveAspectRatio="none" aria-hidden="true">
        <path class="wave-rest" pathLength="100" d="..."></path>
        <path class="wave-done" pathLength="100" d="..."></path>
      </svg>
      <span class="g-media__knob"></span>
    </div>
    <span data-media-total>3:24</span>
  </div>
  <div class="g-media__controls">...</div>
</div>
```

The played waveform uses `stroke-dashoffset`; the knob follows the same ratio.
Audio, if any, is a separate `<audio>` element. Do not fake a progress bar with
a non-focusable div.

### 9. Toast

```html
<div class="g-toast sg sg--gray" role="status" aria-live="polite" aria-atomic="true">
  <span>Palette copied</span>
  <button class="g-toast__action" type="button">Undo</button>
</div>
```

One line, one optional action, auto-dismiss around 3.8 s. Never use a toast for
an error that needs a decision; use a dialog or inline message.

### 10. FAB speed-dial

```html
<div class="g-fab" data-fab>
  <div class="g-fab__menu" id="fab-menu">
    <button class="g-fab__item sg sg--amber sg--button sg--ripple" type="button" style="--i: 0">Audio</button>
    <button class="g-fab__item sg sg--amber sg--button sg--ripple" type="button" style="--i: 1">Image</button>
  </div>
  <button class="g-fab__btn sg sg--coral sg--button sg--ripple" type="button"
          data-fab-trigger aria-expanded="false" aria-controls="fab-menu" aria-label="Create">...</button>
</div>
```

Items stagger at 42 ms. When closed, the menu must be `inert` or hidden from
focus; CSS opacity alone is not enough. Escape closes and returns focus.

### 11. Card

```html
<article class="g-card sg sg--card">
  <div class="g-card__top">
    <div class="g-card__icon" aria-hidden="true">...</div>
    <div>
      <h3 class="g-card__title">Tide pool study</h3>
      <p class="g-card__sub">Field notes · 04</p>
    </div>
  </div>
  <p class="g-card__body">Six pigments sampled at the morning low tide.</p>
  <div class="g-card__tags"><span class="g-card__tag">Color</span></div>
  <div class="g-card__foot">...</div>
</article>
```

The card is a surface, not a link. If the whole card is clickable, add one real
link with a stretched hit area and keep inner actions above it.

### 12. Theme switcher

```html
<div class="g-theme-pill sg sg--white" role="group" aria-label="Theme">
  <button class="g-theme-pill__swatch" type="button" data-theme-value="sea"
          aria-pressed="true" aria-label="Sea glass" style="--a:#d7f8f2; --b:#aee9e0"></button>
  <button class="g-theme-pill__swatch" type="button" data-theme-value="dune"
          aria-pressed="false" aria-label="Dune glass" style="--a:#f3b88b; --b:#f1c468"></button>
</div>
```

Swatches are radios in spirit: one pressed, arrow-key movement recommended.
Apply the theme by setting `data-theme` on `<html>` or a subtree, then persist
the choice if the product wants memory.

## Theme contract

Three distinct themes ship: `sea`, `dune`, `mineral`. Each has twelve
slots × three values (36 pigment tokens) plus three room colours.

A custom theme is a plain block:

```css
[data-theme="my-sea"] {
  --sg-page: #f2f2ef;
  --sg-warm: #ebd8c2;
  --sg-handle: #45c9c1;

  --sg-mint-a: #d7f8f2;
  --sg-mint-b: #aee9e0;
  --sg-mint-i: #0d5957;
  /* ... eleven more slots ... */
}
```

Rules for new themes:

1. Keep the three-value contract: start, end, ink.
2. Test ink against **both** stops. AA is 4.5:1; aim for 7:1 on body text.
3. Keep `--sg-page` and `--sg-warm` in the same warm/cool family as the glass.
4. Pastel glass needs dark ink. Do not create a dark-on-dark theme and call it
   Sea Glass; use Dusk for the room instead.
5. Use the Theme Studio to measure and export: `/themes/`.

## Dusk

`data-sg-mode="dusk"` changes the room — page, panels, text, chrome — to a warm
twilight. The glass stays pastel and the ink stays dark. This is deliberate:
inverting the glass destroys the material. Implement Dusk at the document or
section root, never by filtering the whole body.

## Motion

Springs are sampled from real damped oscillators into CSS `linear()`:

| Token | Character | Use |
| --- | --- | --- |
| `--sg-spring-snap` | 360 ms, tight | overlays, search height, puck settle |
| `--sg-spring-pop` | 580 ms, visible overshoot | button release, chips, FAB items, toast |
| `--sg-spring-soft` | 480 ms, nearly critical | shadows, layout, theme fades |
| `--sg-spring-wob` | 640 ms, playful | album art, one-shots |

Rules:

- Animate `transform`, `scale`, `translate`, `rotate`, `opacity` and custom
  properties. Avoid animating layout where a transform will do.
- One-shot entrances must not re-run on every hover.
- Under `prefers-reduced-motion: reduce`, transitions collapse to 0.01 s and
  decorative loops stop. State changes remain immediate and visible.
- Theme changes may cascade by distance (`--sg-td`), but the total cascade should
  stay under ~450 ms.

## Sound

The reference implementation synthesizes four Foley gestures and an ambient pad
with Web Audio. There are no audio files and no autoplay.

- `glassTap` — 75 ms sine + triangle chime, default press feedback.
- `puckGlide` — 340 → 520 Hz sweep for the nav puck.
- `themeChime` — C-major arpeggio for a palette change.
- `sliderTick` — pitch-mapped micro-click, throttled to ~42 ms.
- Ambient pad — four detuned voices through a breathing low-pass filter.

Persist the preference (`sg-sound`), expose a visible toggle, and suspend the
context when sound is off. Never make sound the only confirmation of an action.

## Accessibility contract

- One `<h1>` per page; landmarks for header, nav, main and footer.
- Every control is reachable and operable by keyboard.
- Focus is visible: `2.5px` outline with a 3 px offset, never `outline: none`
  without a replacement.
- Decorative glass layers are `aria-hidden="true"`; the accessible name lives on
  the control, not on the decoration.
- Sliders expose `role="slider"`, `aria-valuemin`, `aria-valuemax`,
  `aria-valuenow` and, where useful, `aria-valuetext`.
- Toggles use `aria-pressed`; segmented controls use `role="radiogroup"` and
  `role="radio"` with roving tabindex; nav uses `aria-current="page"`.
- Popovers close on Escape and outside pointerdown, and return focus to the
  trigger.
- Streaming answers use `aria-live="polite"` and `aria-busy`; the stop button is
  a real button and stays reachable.
- Hit areas are at least 44×44 px on touch.
- Do not use `user-select: none` globally. Allow selection of prose and code.

## Common mistakes

| Mistake | Fix |
| --- | --- |
| White text on pastel glass | Use the slot ink (`--sg-mint-i`). |
| A flat `background: rgba(255,255,255,.2)` | Use `.sg` and a pigment; the eight layers are the material. |
| Global `filter: brightness()` for a dark mode | Use `data-sg-mode="dusk"` tokens. |
| Hiding a popover with `opacity: 0` only | Add `hidden`/`inert`; manage focus. |
| Animating `left`/`width` for a puck | Use transform or accept the measured left/width transition; re-measure after fonts. |
| A `<div role="button">` | Use `<button>`. |
| Re-running the chip cascade on every render | Run the entrance once per mount. |
| Autoplaying the ambient pad | Enable audio only after an explicit gesture. |
| Hard-coding `#aee9e0` in a component | Reference `var(--sg-mint-b)`. |
| Ignoring `prefers-reduced-motion` | Ship the reduced-motion contract. |

## Validation checklist

Before calling a Sea Glass interface done:

- [ ] Every glass surface has `.sg` and exactly one pigment class.
- [ ] No literal colours in component CSS; tokens only.
- [ ] All three themes render without invisible text (spot-check contrast).
- [ ] Dusk keeps glass pastel and page text readable.
- [ ] Every interactive element has a keyboard path and a visible focus ring.
- [ ] Toggles/radios/sliders expose the correct ARIA state.
- [ ] Popovers and menus hide from focus when closed.
- [ ] `prefers-reduced-motion` collapses motion without losing state.
- [ ] Sound is off by default and never autoplays.
- [ ] Layout holds at 360 px, 768 px and 1440 px.
- [ ] No image requests: frost and grain are inline SVG/CSS.
- [ ] The page is readable with JavaScript disabled.

## Machine files

- `/sea-glass.css` — material, themes, motion.
- `/sea-glass-components.css` — the fifteen component recipes.
- `/registry.json` — structured components, docs, themes and tokens.
- `/llms.txt` — compact index.
- `/llms-full.txt` — the complete handbook and component docs.
- `/search-index.json` — every page as a search entry.
- Per-page Markdown — append `.md` to any docs or component URL.

## License

MIT. Use it, fork it, ship it. Attribution is welcome, not required.
