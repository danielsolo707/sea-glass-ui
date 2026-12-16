// Component documentation: the single source for pages, search, registry,
// Markdown mirrors and the AI corpus.

export type Snippet = { lang: 'html' | 'css' | 'js'; title?: string; code: string }

export type ComponentDoc = {
  slug: string
  name: string
  tagline: string
  description: string
  category: 'Actions' | 'Input' | 'Navigation' | 'Content'
  since: string
  usage: string[]
  avoid: string[]
  anatomy: Array<[string, string]>
  behavior: string[]
  accessibility: string[]
  props: Array<{ name: string; type: string; default: string; description: string }>
  snippets: Snippet[]
  related: string[]
}

const rippleJs = `document.addEventListener('pointerdown', (event) => {
  const surface = event.target.closest('.sg--ripple');
  if (!surface) return;
  const box = surface.getBoundingClientRect();
  const dot = document.createElement('span');
  dot.className = 'sg-ripple';
  dot.style.left = event.clientX - box.left + 'px';
  dot.style.top = event.clientY - box.top + 'px';
  surface.append(dot);
  dot.addEventListener('animationend', () => dot.remove());
});`

export const COMPONENTS: ComponentDoc[] = [
  {
    slug: 'button',
    name: 'Button',
    tagline: 'A pressable pebble with a spring release.',
    description:
      'The primary action surface. It shares the material with every other piece, then adds hover lift, a cushion press and an optional caustic ripple born at the exact point of contact.',
    category: 'Actions',
    since: '1.0.0',
    usage: [
      'One primary action per view. Mint is the signature; use it once.',
      'Coral for destructive or create actions, blue for secondary, white for quiet actions.',
      'Icon plus label whenever the action is not universally understood.',
      'Pill shape in toolbars; 22px radius for standalone actions.',
    ],
    avoid: [
      'More than three glass buttons in one row — the page becomes a toy box.',
      'White or light text. The pigment ink is part of the palette.',
      'A hard border or an extra shadow. The material already includes both.',
      'Using a `<div>` with a click handler. Press physics need a real button.',
    ],
    anatomy: [
      ['Pigment body', 'A 170° gradient using the slot A and B colors.'],
      ['Catchlight', 'A white radial hotspot offset toward the light source.'],
      ['Rim', 'A sunlit inset plus a luminous far-side inset that reads as thickness.'],
      ['Ripple', 'An optional radial flash that grows from the press point in 620ms.'],
      ['Ink label', 'Theme-provided text color, at least 4.5:1 on both gradient stops.'],
    ],
    behavior: [
      'Hover lifts 2.5px, scales to 1.038 and deepens elevation to 1.45.',
      'Press squishes to 0.96 × 0.91 and drops elevation to 0.42 in 100ms.',
      'Release returns on `--sg-spring-pop` — it overshoots slightly, then settles.',
      'The ripple uses the pointer position, not the element center.',
    ],
    accessibility: [
      'Use a native `<button>` and keep the label as text, not a background image.',
      'Icon-only buttons require `aria-label`.',
      'The focus ring is drawn outside the glass with a 3px offset.',
      'Disabled state uses `disabled` plus reduced opacity; it never relies on color alone.',
    ],
    props: [
      { name: 'class', type: '`sg sg--{slot} sg--button`', default: 'required', description: 'Material, pigment and press behavior.' },
      { name: '`--sg-r`', type: 'length', default: '22px', description: 'Corner radius. Use 999px for pills.' },
      { name: '`--sg-d`', type: 'number', default: '1', description: 'Elevation multiplier.' },
      { name: '`--sg-s`', type: 'number', default: '1', description: 'Tumbled wobble of the radius.' },
      { name: 'disabled', type: 'attribute', default: '—', description: 'Native disabled; the recipe fades to 45% and stops pointer events.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'button.html',
        code: `<button class="sg sg--mint sg--button sg--ripple g-btn" type="button">
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
    <path d="M5 12.5 10 17.5 19 7"/>
  </svg>
  Save changes
</button>`,
      },
      {
        lang: 'css',
        title: 'button.css',
        code: `.g-btn {
  --sg-r: 22px;
  height: 52px;
  padding: 0 22px;
  gap: 9px;
  font-size: 15px;
  font-weight: 600;
}

.g-btn--sm { --sg-r: 18px; height: 40px; padding: 0 16px; font-size: 13px; }
.g-btn--icon { width: 52px; padding: 0; justify-content: center; }
.g-btn--pill { --sg-r: 999px; }`,
      },
      { lang: 'js', title: 'ripple.js', code: rippleJs },
    ],
    related: ['toggle', 'fab', 'chips'],
  },
  {
    slug: 'toggle',
    name: 'Toggle',
    tagline: 'A square push-toggle that becomes a squircle.',
    description:
      'The room-level switch from the original scene: Dusk, flashlight, Wi-Fi. Its state change is a radius morph, not a color swap, so the pigment can stay calm.',
    category: 'Actions',
    since: '1.0.0',
    usage: [
      'Room-level settings: light, sound, connectivity, preview mode.',
      'Icon-only tools where the icon is unambiguous.',
      'Paired with a short text label outside the glass when the icon is not.',
      'Two to four toggles in a cluster, never a wall of them.',
    ],
    avoid: [
      'Binary form fields — use a native checkbox or switch.',
      'Destructive actions. A toggle implies a reversible state.',
      'State communicated by color alone; the radius and icon must move too.',
    ],
    anatomy: [
      ['Round base', 'A 72px pebble with `--sg-r: 34px` and a small wobble.'],
      ['Pressed shape', 'The radius drops to 22px, reading as a squircle.'],
      ['Icon', 'Rotates and scales on state change.'],
      ['State', '`aria-pressed` is the source of truth for styling and assistive tech.'],
    ],
    behavior: [
      'The radius morph uses the pop spring, so the corner overshoots softly.',
      'The icon rotates −16° and scales to 1.12 when on.',
      'A 72px target satisfies touch guidance without extra padding.',
      'The demo pairs the toggle with a live label that announces the state.',
    ],
    accessibility: [
      'Use `<button aria-pressed="true|false">`, not a checkbox with a fake visual.',
      'Every icon-only toggle needs an `aria-label` that names the setting.',
      'Do not rely on the pressed color; the shape and icon change as well.',
      'The focus ring is outside the glass and visible in both modes.',
    ],
    props: [
      { name: 'aria-pressed', type: 'boolean', default: 'false', description: 'The on/off state, also drives the CSS.' },
      { name: '`--sg-r`', type: 'length', default: '34px', description: 'Base radius; the on state is 22px in the recipe.' },
      { name: 'class', type: '`sg sg--{slot} sg--button`', default: 'required', description: 'Material and press physics.' },
      { name: 'aria-label', type: 'string', default: '—', description: 'Required for icon-only toggles.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'toggle.html',
        code: `<button class="sg sg--gray sg--button sg--ripple g-toggle"
        type="button" aria-pressed="false" aria-label="Dusk mode">
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none"
       stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>
  </svg>
</button>`,
      },
      {
        lang: 'css',
        title: 'toggle.css',
        code: `.g-toggle {
  --sg-r: 34px;
  --sg-s: 0.18;
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
}

.g-toggle[aria-pressed="true"] { --sg-r: 22px; }

.g-toggle svg {
  width: 26px;
  height: 26px;
  transition: rotate var(--sg-t-soft) var(--sg-out),
              scale var(--sg-t-soft) var(--sg-out);
}

.g-toggle[aria-pressed="true"] svg { rotate: -16deg; scale: 1.12; }`,
      },
      {
        lang: 'js',
        title: 'toggle.js',
        code: `const toggle = document.querySelector('.g-toggle');

toggle.addEventListener('click', () => {
  const on = toggle.getAttribute('aria-pressed') !== 'true';
  toggle.setAttribute('aria-pressed', String(on));
  document.documentElement.dataset.sgMode = on ? 'dusk' : 'day';
});`,
      },
    ],
    related: ['button', 'theme-switcher', 'segmented'],
  },
  {
    slug: 'segmented',
    name: 'Segmented control',
    tagline: 'Three fused pebbles; the selected one grows.',
    description:
      'A radio group disguised as tumbled glass. Selection changes width, radius, weight and a checkmark, all on the pop spring — no sliding indicator, no underline.',
    category: 'Input',
    since: '1.0.0',
    usage: [
      'Two to four mutually exclusive options, all visible at once.',
      'Time ranges, density, view modes, small preference sets.',
      'When the options deserve equal visual weight and the labels fit on one line.',
    ],
    avoid: [
      'More than four items. The faces become too narrow to read.',
      'Multi-select. Use chips with `aria-pressed` instead.',
      'Long labels. Two or three words per segment is the ceiling.',
      'Using it for navigation. It changes a value, not a page.',
    ],
    anatomy: [
      ['Fused group', 'A flex row with 5px gaps; the outer corners are 27px and the inner ones 13px.'],
      ['Selected face', 'Grows to 1.32 flex, becomes a 27px pill and gains weight.'],
      ['Check', 'An 17px checkmark expands from zero width with the pop spring.'],
      ['Pigment', 'Each face is its own `.sg`; selected can be mint or stay the same slot.'],
    ],
    behavior: [
      'The selected face grows and the others yield, so the row width never changes.',
      'The checkmark appears after the width settles, avoiding a cramped transition.',
      'Hover adds a small lift to the individual face, not the group.',
      'Arrow keys move selection in the demo; the underlying pattern is a radio group.',
    ],
    accessibility: [
      'Wrap in `role="radiogroup"` with an `aria-label`.',
      'Each face is `role="radio"` with `aria-checked`.',
      'Use roving `tabindex`: only the selected face is in the tab order; arrows move between faces.',
      'Do not remove the visible focus ring; it is the only keyboard affordance.',
    ],
    props: [
      { name: 'role', type: '`radiogroup` / `radio`', default: '—', description: 'Required ARIA roles.' },
      { name: 'aria-checked', type: 'boolean', default: 'false', description: 'Selected state per face.' },
      { name: '`--sg-r`', type: 'length', default: '13px / 27px', description: 'Inner and outer radii; the recipe handles first/last.' },
      { name: '`--sg-s`', type: 'number', default: '0.5', description: 'Wobble for the tumbled edge.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'segmented.html',
        code: `<div class="g-seg" role="radiogroup" aria-label="Timeframe">
  <button class="sg sg--mint sg--button g-seg__item is-sel"
          role="radio" aria-checked="true" type="button">
    <span class="g-seg__check" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
           stroke-width="2.4" stroke-linecap="round"><path d="M5 12.5 10 17.5 19 7"/></svg>
    </span>Today
  </button>
  <button class="sg sg--mint sg--button g-seg__item"
          role="radio" aria-checked="false" type="button">Week</button>
  <button class="sg sg--mint sg--button g-seg__item"
          role="radio" aria-checked="false" type="button">Month</button>
</div>`,
      },
      {
        lang: 'css',
        title: 'segmented.css',
        code: `.g-seg {
  display: flex;
  gap: 5px;
  height: 56px;
  max-width: 430px;
}

.g-seg__item {
  flex: 1 1 0;
  --sg-r: 13px;
  --sg-s: 0.5;
  transition: flex-grow var(--sg-t-pop) var(--sg-spring-pop);
}

.g-seg__item:first-child { --sg-r: 27px 13px 13px 27px; }
.g-seg__item:last-child  { --sg-r: 13px 27px 27px 13px; }
.g-seg__item.is-sel     { flex-grow: 1.32; --sg-r: 27px; font-weight: 650; }`,
      },
      {
        lang: 'js',
        title: 'segmented.js',
        code: `const group = document.querySelector('.g-seg');

group.addEventListener('click', (event) => {
  const next = event.target.closest('.g-seg__item');
  if (!next) return;
  for (const item of group.children) {
    const selected = item === next;
    item.classList.toggle('is-sel', selected);
    item.setAttribute('aria-checked', String(selected));
    item.tabIndex = selected ? 0 : -1;
  }
  next.focus();
});`,
      },
    ],
    related: ['chips', 'slider', 'toggle'],
  },
  {
    slug: 'slider',
    name: 'Slider',
    tagline: 'A spring-track control with a stretching handle.',
    description:
      'Brightness, volume or progress as a strip of glass. The fill is a second piece of glass, and the handle stretches with drag velocity while a sun mark rotates with the value.',
    category: 'Input',
    since: '1.0.0',
    usage: [
      'Continuous values where the exact number matters less than the feel.',
      'Brightness, volume, warmth, playback position.',
      'Always pair with an aria value and a visible readout when precision matters.',
    ],
    avoid: [
      'Discrete sets — use the segmented control.',
      'Controlling the brightness of the entire page. The original demo does it; it is an accessibility risk.',
      'Hiding the handle until hover. Touch users need to see where it is.',
    ],
    anatomy: [
      ['Track', '`.sg--mint-track` at 54px with low elevation.'],
      ['Fill', 'A mint glass strip whose width equals the value.'],
      ['Handle', 'A 6 × 64px vertical bar in `--sg-handle`; it becomes 10px wide while dragging.'],
      ['Sun', 'Rotates with the value, from −70° at 0 to +70° at 100.'],
    ],
    behavior: [
      'A critically damped JS spring (k = 420, ζ = 0.82) follows the pointer.',
      'Velocity stretches the handle on the y axis through `--hy`.',
      'The fill width uses a 0.4s spring when set by keyboard, and none while dragging.',
      'Ticks are rate-limited to 42ms and pitch-mapped to the value.',
    ],
    accessibility: [
      'Use `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`.',
      'Arrow keys change by 1; PageUp/PageDown by 10; Home/End jump to the ends.',
      'The visible numeric readout should be associated or announced via `aria-valuetext`.',
      'The hit area is 54px tall even though the handle is thin.',
    ],
    props: [
      { name: '`--v`', type: 'number', default: '72', description: 'Value 0–100; drives fill width and handle position.' },
      { name: 'role', type: '`slider`', default: '—', description: 'Required on the interactive wrapper.' },
      { name: 'aria-valuenow', type: 'number', default: '—', description: 'Keep in sync with `--v`.' },
      { name: '`--hy`', type: 'number', default: '1', description: 'Vertical handle stretch while dragging.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'slider.html',
        code: `<div class="g-slider" data-slider role="slider" tabindex="0"
     aria-label="Brightness" aria-valuemin="0" aria-valuemax="100"
     aria-valuenow="72" style="--v: 72">
  <div class="sg sg--mint-track g-slider__track" aria-hidden="true"></div>
  <div class="sg sg--mint g-slider__fill" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="1.7" stroke-linecap="round">
      <circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>
    </svg>
  </div>
  <div class="g-slider__handle" aria-hidden="true"></div>
</div>`,
      },
      {
        lang: 'css',
        title: 'slider.css',
        code: `.g-slider {
  --v: 72;
  position: relative;
  height: 54px;
  max-width: 430px;
  border-radius: 27px;
  touch-action: none;
  cursor: ew-resize;
}

.g-slider__track { position: absolute; inset: 0; --sg-r: 27px; }
.g-slider__fill  { position: absolute; inset: 0 auto 0 0; width: calc(var(--v) * 1%);
                   border-radius: 27px 12px 12px 27px; }
.g-slider__handle { position: absolute; top: -5px; left: calc(var(--v) * 1%);
                    width: 6px; height: 64px; margin-left: -3px; border-radius: 4px;
                    background: var(--sg-handle); scale: 1 var(--hy, 1); }`,
      },
      {
        lang: 'js',
        title: 'slider.js',
        code: `const slider = document.querySelector('[data-slider]');

function setValue(value) {
  const next = Math.min(100, Math.max(0, Math.round(value)));
  slider.style.setProperty('--v', next);
  slider.setAttribute('aria-valuenow', next);
}

slider.addEventListener('pointerdown', (event) => {
  slider.setPointerCapture(event.pointerId);
  slider.classList.add('is-drag');

  const move = (moveEvent) => {
    const box = slider.getBoundingClientRect();
    setValue(((moveEvent.clientX - box.left) / box.width) * 100);
  };

  move(event);
  slider.addEventListener('pointermove', move);
  slider.addEventListener('pointerup', () => {
    slider.classList.remove('is-drag');
    slider.removeEventListener('pointermove', move);
  }, { once: true });
});

slider.addEventListener('keydown', (event) => {
  const current = Number(slider.getAttribute('aria-valuenow'));
  const step = event.key === 'PageUp' || event.key === 'PageDown' ? 10 : 1;
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') setValue(current + step);
  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') setValue(current - step);
  if (event.key === 'Home') setValue(0);
  if (event.key === 'End') setValue(100);
});`,
      },
    ],
    related: ['segmented', 'media-player', 'toggle'],
  },
  {
    slug: 'chips',
    name: 'Chips',
    tagline: 'Suggestion chips that cascade in on a 45ms stagger.',
    description:
      'Small, low-elevation glass pills for suggestions and filters. They arrive one after another when their parent search opens, and can toggle into a dark selected state.',
    category: 'Input',
    since: '1.0.0',
    usage: [
      'Search suggestions and example prompts.',
      'Filters that apply immediately.',
      'Quick replies in a conversational interface.',
      'Three to six chips per group; more belongs in a menu.',
    ],
    avoid: [
      'Primary actions. A chip is a suggestion, not a commitment.',
      'Long sentences. Two to four words keeps the pill legible.',
      'A selected state that only changes hue. Use the dark ink fill plus `aria-pressed`.',
    ],
    anatomy: [
      ['Pill', 'A white gradient with a 1px white border and a soft ink shadow.'],
      ['Stagger', 'Each chip reads `--k` and delays by `--k * 45ms + 140ms`.'],
      ['Selected', 'Ink fill, warm paper text, stronger shadow.'],
      ['Count', 'An optional mono numeral for filter counts.'],
    ],
    behavior: [
      'Hover lifts 2px and brightens the fill.',
      'Press squishes to 0.95 in 100ms.',
      'The parent controls the entrance; chips never animate on their own.',
      'Counts use tabular mono numerals so they do not jitter.',
    ],
    accessibility: [
      'Use `<button type="button">` for each chip.',
      'Filter chips use `aria-pressed`; suggestion chips are plain buttons.',
      'Wrap a filter set in a labelled group.',
      'Focus follows DOM order, which matches the visual stagger after it settles.',
    ],
    props: [
      { name: 'aria-pressed', type: 'boolean', default: '—', description: 'Present only for toggleable filter chips.' },
      { name: '`--k`', type: 'number', default: '0', description: 'Stagger index used for the entrance delay.' },
      { name: 'class', type: '`g-chip`', default: '—', description: 'Recipe class; the chips are not `.sg` surfaces.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'chips.html',
        code: `<div class="g-chips" role="group" aria-label="Try asking">
  <button class="g-chip" type="button">Tidal patterns</button>
  <button class="g-chip" type="button">Sea glass colors</button>
  <button class="g-chip" type="button" aria-pressed="true">Field notes</button>
  <button class="g-chip" type="button">Sound design</button>
</div>`,
      },
      {
        lang: 'css',
        title: 'chips.css',
        code: `.g-chip {
  height: 36px;
  padding: 0 14px;
  border-radius: 18px;
  font-size: 13.5px;
  color: #3a3833;
  background: linear-gradient(180deg, rgba(255,255,255,.78), rgba(255,255,255,.46));
  border: 1px solid rgba(255,255,255,.88);
  box-shadow: 0 2px 5px -1px rgba(40,36,28,.22),
              inset 0 -2px 3px -1px rgba(40,36,28,.08);
  transition: scale var(--sg-t-pop) var(--sg-spring-pop),
              translate var(--sg-t-pop) var(--sg-spring-pop);
}

.g-chip:hover  { scale: 1.045; translate: 0 -2px; }
.g-chip:active { scale: .95; }

.g-chip[aria-pressed="true"] {
  background: #2f332e;
  color: #f4f2ea;
  border-color: #2f332e;
}`,
      },
    ],
    related: ['search-ai', 'segmented', 'button'],
  },
  {
    slug: 'search-ai',
    name: 'Search & AI',
    tagline: 'A search field that unfolds into a streaming reply.',
    description:
      'The signature interaction: one glass surface grows from 58px into a suggestion panel, then into an answer that streams word by word. The demo is local and labelled — the interaction pattern is the product, not a hidden model.',
    category: 'Input',
    since: '1.0.0',
    usage: [
      'A search entry point that also offers guided prompts.',
      'AI answers where the streaming and stop affordance are visible.',
      'Mobile-first search where a full-screen takeover would be too heavy.',
      'Demo or prototype surfaces that need to feel real without a backend.',
    ],
    avoid: [
      'Presenting canned text as a live model without labelling it.',
      'Streaming without a stop button or an `aria-live` region.',
      'Hiding the input after submit — people need to edit their question.',
      'Using a mic icon that requests permission without a clear explanation.',
    ],
    anatomy: [
      ['Row', '20px search icon, flexible input, mic, camera and the white AI pill.'],
      ['Panel', 'The same glass grows in height; suggestions fade in on a stagger.'],
      ['Reply', 'A mode label, the question, the streaming answer and "Ask another".'],
      ['Listening', 'An honest demo state: pulsing orb, waveform, and no fake transcript.'],
    ],
    behavior: [
      'Height animates on the snap spring; the content is measured, not guessed.',
      'Four suggestion chips arrive at 45ms intervals.',
      'Submit switches to the reply panel and streams at 46ms per word.',
      'The stop action cancels the timer and leaves the partial answer visible.',
      'Escape closes the panel and returns focus to the input.',
    ],
    accessibility: [
      'Wrap in `role="search"` and label the input with a visually hidden `<label>`.',
      'The reply container uses `aria-live="polite"` and `aria-busy` while streaming.',
      'The AI button gets `aria-expanded` and controls the panel.',
      'Listening is a demo; if real, ask for microphone permission only after a click.',
      'Do not trap focus. Tab continues through the panel and out.',
    ],
    props: [
      { name: 'data-search', type: 'attribute', default: '—', description: 'Root hook for the demo controller.' },
      { name: 'aria-expanded', type: 'boolean', default: 'false', description: 'On the trigger; mirrors the open class.' },
      { name: 'aria-live', type: '`polite`', default: '—', description: 'On the reply body.' },
      { name: 'data-answer', type: 'string', default: '—', description: 'Canned answer for the local demo.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'search.html',
        code: `<div class="g-search sg sg--blue" data-search>
  <div class="g-search__row">
    <svg class="g-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16.5 4.5 4.5"/></svg>
    <input class="g-search__input" type="search" placeholder="Search"
           aria-label="Search" />
    <button class="g-search__mini" type="button" aria-label="Voice search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>
    </button>
    <button class="g-search__ai" type="button" aria-expanded="false">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/></svg>
      AI Mode
    </button>
  </div>

  <div class="g-search__suggest">
    <span class="g-search__label">Try asking</span>
    <div class="g-search__chips">
      <button class="g-chip" style="--k: 0" type="button">How does the light move?</button>
      <button class="g-chip" style="--k: 1" type="button">Which themes exist?</button>
      <button class="g-chip" style="--k: 2" type="button">Is there a React version?</button>
    </div>
  </div>

  <div class="g-search__reply" aria-live="polite">
    <div class="g-search__reply-top">
      <span class="g-search__mode">Demo reply · local</span>
      <button class="g-search__back" type="button">Ask another</button>
    </div>
    <div class="g-search__q"></div>
    <div class="g-search__a"></div>
  </div>
</div>`,
      },
      {
        lang: 'css',
        title: 'search.css',
        code: `.g-search {
  --sg-r: 29px;
  height: 58px;
  overflow: hidden;
  transition: height .34s var(--sg-spring-snap);
}

.g-search.is-open    { height: 252px; }
.g-search.is-replying { height: 290px; }

.g-search__row {
  height: 58px;
  display: flex;
  align-items: center;
  padding: 0 8px 0 20px;
}

.g-chip {
  opacity: 0;
  translate: 0 8px;
  transition: opacity .3s ease calc(var(--k) * 45ms + 140ms),
              translate .4s var(--sg-spring-pop) calc(var(--k) * 45ms + 140ms);
}

.g-search.is-open .g-chip { opacity: 1; translate: 0 0; }`,
      },
      {
        lang: 'js',
        title: 'stream.js',
        code: `const root = document.querySelector('[data-search]');
const input = root.querySelector('.g-search__input');
const answer = root.querySelector('.g-search__a');
let stream;

async function reply(question) {
  root.classList.add('is-replying');
  root.querySelector('.g-search__q').textContent = question;
  answer.textContent = '';

  const words = root.dataset.answer.split(' ');
  for (const word of words) {
    if (!root.classList.contains('is-replying')) return;
    answer.append(word + ' ');
    await new Promise((resolve) => (stream = setTimeout(resolve, 46)));
  }
}

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') reply(input.value);
});`,
      },
    ],
    related: ['chips', 'button', 'nav-pill'],
  },
  {
    slug: 'nav-pill',
    name: 'Nav pill',
    tagline: 'A gooey puck that stretches between destinations.',
    description:
      'Four or five icon destinations inside one piece of glass. The indicator stretches across the gap, then snaps to the destination width — a small piece of physics that makes navigation feel tactile.',
    category: 'Navigation',
    since: '1.0.0',
    usage: [
      'A compact primary navigation on mobile or in an app shell.',
      'Four to five destinations, icon-first, with accessible names.',
      'The selected destination can swap to a filled icon.',
      'Badges for unread counts belong on the icon, not the pill.',
    ],
    avoid: [
      'Seven or more destinations. Icons lose meaning and targets shrink.',
      'Desktop-only sites with a lot of sections; a normal nav bar is clearer.',
      'Animated hover indicators. The puck tracks selection, not the pointer.',
    ],
    anatomy: [
      ['Pill', 'A 60px glass bar with a 30px radius and a small wobble.'],
      ['Puck', 'A white glass circle that moves between buttons.'],
      ['Items', '50 × 50px targets with 25px icons and optional badges.'],
      ['Current', 'Filled icon plus `aria-current="page"`.'],
    ],
    behavior: [
      'The puck stretches horizontally while travelling, then settles to 1× width.',
      'Selection fires a short `puckGlide` when sound is on.',
      'Badges disappear with a spring scale, not a display toggle.',
      'The bar itself never changes size.',
    ],
    accessibility: [
      'Wrap in `<nav aria-label="Primary">` and a `<ul>` if the items are links.',
      'Use `aria-current="page"` for the active destination.',
      'Icon-only links need an accessible name — visible labels are better.',
      'Maintain 44px targets; the recipe uses 50px.',
    ],
    props: [
      { name: 'aria-current', type: '`page`', default: '—', description: 'Marks the active destination.' },
      { name: 'data-nav', type: 'attribute', default: '—', description: 'Root hook for the puck controller.' },
      { name: '`--sg-r`', type: 'length', default: '30px', description: 'Bar radius.' },
      { name: '`--sg-s`', type: 'number', default: '0.7', description: 'Tumbled wobble.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'nav.html',
        code: `<nav class="g-nav sg sg--magenta" data-nav aria-label="Primary">
  <span class="g-nav__puck sg sg--white sg--still" aria-hidden="true"></span>
  <button class="g-nav__btn is-sel" type="button" aria-label="Home" aria-current="page">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1Z"/></svg>
  </button>
  <button class="g-nav__btn" type="button" aria-label="Search">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16.5 4.5 4.5"/></svg>
  </button>
  <button class="g-nav__btn" type="button" aria-label="Chat">
    <span class="g-nav__dot" aria-hidden="true"></span>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4Z"/><path d="M8 9h8M8 12h5"/></svg>
  </button>
  <button class="g-nav__btn" type="button" aria-label="Profile">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>
  </button>
</nav>`,
      },
      {
        lang: 'css',
        title: 'nav.css',
        code: `.g-nav {
  --sg-r: 30px;
  position: relative;
  height: 60px;
  padding: 5px;
  display: flex;
  justify-content: space-between;
}

.g-nav__puck {
  position: absolute;
  top: 5px;
  left: 5px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(180deg, #fff, #f6f2f8);
  box-shadow: 0 3px 8px -2px rgba(40,30,50,.35),
              inset 0 1.5px 2px #fff;
  transition: transform .5s var(--sg-spring-snap);
}

.g-nav__btn { width: 50px; height: 50px; opacity: .54; }
.g-nav__btn.is-sel { opacity: 1; }`,
      },
      {
        lang: 'js',
        title: 'nav.js',
        code: `const nav = document.querySelector('[data-nav]');
const puck = nav.querySelector('.g-nav__puck');
const items = [...nav.querySelectorAll('.g-nav__btn')];
let x = 0;

items.forEach((item) => {
  item.addEventListener('click', () => {
    items.forEach((other) => {
      other.classList.toggle('is-sel', other === item);
      if (other === item) other.setAttribute('aria-current', 'page');
      else other.removeAttribute('aria-current');
    });

    const next = item.offsetLeft - items[0].offsetLeft;
    puck.animate(
      [
        { transform: 'translateX(' + x + 'px) scaleX(1)' },
        { transform: 'translateX(' + next + 'px) scaleX(1.25)', offset: 0.45 },
        { transform: 'translateX(' + next + 'px) scaleX(1)' }
      ],
      { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }
    );
    x = next;
  });
});`,
      },
    ],
    related: ['media-player', 'theme-switcher', 'button'],
  },
  {
    slug: 'media-player',
    name: 'Media player',
    tagline: 'A wavy scrubber and a morphing play button.',
    description:
      'Three tracks, a sine-wave progress line, a circle-to-squircle play button and a generated ambient pad. No audio files, no external player, no autoplay.',
    category: 'Content',
    since: '1.0.0',
    usage: [
      'Now-playing surfaces in a dashboard or demo.',
      'Podcast or ambient audio with a small control set.',
      'Anywhere the player is a supporting element, not the whole page.',
    ],
    avoid: [
      'Autoplay. The pad starts only after a click.',
      'Fake progress that does not correspond to audio time.',
      'A scrub target thinner than 24px.',
    ],
    anatomy: [
      ['Art', 'An amber glass puck with a wobbling wave glyph while playing.'],
      ['Wave', 'Two SVG paths: a muted rest line and a bright played line revealed by dash offset.'],
      ['Knob', 'A 3px bar that widens while scrubbing.'],
      ['Play', 'A white glass circle that becomes a squircle when playing.'],
    ],
    behavior: [
      'Play morphs the radius from 30px to 19px and cross-rotates the two icons.',
      'Progress advances every 250ms while playing; scrubbing jumps directly.',
      'The ambient pad fades in over 0.8s and stops on pause or track change.',
      'Three tracks swap title, art pigment and chord with a 0.3s cross-fade.',
    ],
    accessibility: [
      'Play uses `aria-pressed`; previous and next have labels.',
      'The scrubber is a `role="slider"` with `aria-valuetext` including time.',
      'Both elapsed and remaining time are visible text.',
      'Space toggles playback when the player has focus; arrows scrub ±5 seconds.',
    ],
    props: [
      { name: 'data-media', type: 'attribute', default: '—', description: 'Root controller hook.' },
      { name: 'aria-pressed', type: 'boolean', default: 'false', description: 'Play state on the play button.' },
      { name: '`--sg-r`', type: 'length', default: '28px', description: 'Card radius.' },
      { name: 'data-track', type: 'number', default: '0', description: 'Active track index.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'player.html',
        code: `<div class="g-media sg sg--card" data-media>
  <div class="g-media__top">
    <div class="g-media__art" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8c2.5-2 4.5 2 7 0s4.5-2 7 0 4.5 0 4.5 0"/><path d="M3 13c2.5-2 4.5 2 7 0s4.5-2 7 0 4.5 0 4.5 0"/><path d="M3 18c2.5-2 4.5 2 7 0s4.5-2 7 0 4.5 0 4.5 0"/></svg>
    </div>
    <div class="g-media__meta">
      <div class="g-media__title">Tidal</div>
      <div class="g-media__sub">Sea Glass Sessions · I</div>
    </div>
    <button class="g-media__out" type="button" aria-label="Audio output">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/></svg>
    </button>
  </div>

  <div class="g-media__scrub" role="slider" tabindex="0"
       aria-label="Playback position" aria-valuemin="0" aria-valuemax="204"
       aria-valuenow="37"
       aria-valuetext="0 minutes 37 seconds of 3 minutes 24 seconds">
    <span class="g-media__time">0:37</span>
    <div class="g-media__wave">
      <svg viewBox="0 0 314 28" preserveAspectRatio="none" aria-hidden="true">
        <path class="wave-rest" pathLength="100" d="M2 14 Q 8 8 14 14 Q 20 5 26 14 Q 32 10 38 14 Q 44 3 50 14 Q 56 7 62 14 Q 68 2 74 14 Q 80 9 86 14 Q 92 6 98 14 Q 104 4 110 14 Q 116 10 122 14 Q 128 5 134 14 Q 140 2 146 14 Q 152 8 158 14 Q 164 4 170 14 Q 176 7 182 14 Q 188 9 194 14 Q 200 3 206 14 Q 212 6 218 14 Q 224 10 230 14 Q 236 4 242 14 Q 248 8 254 14 Q 260 5 266 14 Q 272 2 278 14 Q 284 9 290 14 Q 296 6 302 14 Q 308 4 314 14"/>
        <path class="wave-done" pathLength="100" d="M2 14 Q 8 8 14 14 Q 20 5 26 14 Q 32 10 38 14 Q 44 3 50 14 Q 56 7 62 14 Q 68 2 74 14 Q 80 9 86 14 Q 92 6 98 14 Q 104 4 110 14 Q 116 10 122 14 Q 128 5 134 14 Q 140 2 146 14 Q 152 8 158 14 Q 164 4 170 14 Q 176 7 182 14 Q 188 9 194 14 Q 200 3 206 14 Q 212 6 218 14 Q 224 10 230 14 Q 236 4 242 14 Q 248 8 254 14 Q 260 5 266 14 Q 272 2 278 14 Q 284 9 290 14 Q 296 6 302 14 Q 308 4 314 14"/>
      </svg>
      <span class="g-media__knob"></span>
    </div>
    <span class="g-media__time g-media__time--right">3:24</span>
  </div>

  <div class="g-media__controls">
    <button class="g-media__ctl" type="button" aria-label="Previous track">
      <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M6 5h2v14H6zM19 5v14L9 12z"/></svg>
    </button>
    <button class="g-media__play sg sg--white sg--button sg--ripple" type="button"
            aria-label="Play" aria-pressed="false">
      <svg class="ic-play" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>
      <svg class="ic-pause" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><rect x="7" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
    </button>
    <button class="g-media__ctl" type="button" aria-label="Next track">
      <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M16 5h2v14h-2zM5 5v14l10-7z"/></svg>
    </button>
  </div>
</div>`,
      },
      {
        lang: 'css',
        title: 'player.css',
        code: `.g-media__play {
  --sg-r: 30px;
  width: 60px;
  height: 60px;
  overflow: hidden;
  transition: border-radius .5s var(--sg-spring-pop);
}

.g-media.is-playing .g-media__play { --sg-r: 19px; }

.g-media__wave .wave-done {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  transition: stroke-dashoffset .2s linear;
}

.g-media__knob {
  position: absolute;
  top: 1px;
  height: 22px;
  width: 3px;
  translate: -50% 0;
}`,
      },
      {
        lang: 'js',
        title: 'player.js',
        code: `const media = document.querySelector('[data-media]');
const play = media.querySelector('.g-media__play');
const wave = media.querySelector('.wave-done');
const knob = media.querySelector('.g-media__knob');

let progress = 18;
let timer;

function render() {
  wave.style.strokeDashoffset = String(100 - progress);
  knob.style.left = progress + '%';
}

function tick() {
  progress = Math.min(100, progress + 0.12);
  render();
}

play.addEventListener('click', () => {
  const playing = media.classList.toggle('is-playing');
  play.setAttribute('aria-pressed', String(playing));
  clearInterval(timer);
  if (playing) {
    pad.start();
    timer = setInterval(tick, 250);
  } else {
    pad.stop();
  }
});

render();`,
      },
    ],
    related: ['card', 'slider', 'nav-pill'],
  },
  {
    slug: 'toast',
    name: 'Toast',
    tagline: 'A glass status pebble with one action.',
    description:
      'For confirmations and undo. It enters on the pop spring, holds for four seconds and pauses its timer while a pointer or focus is inside.',
    category: 'Content',
    since: '1.0.0',
    usage: [
      'Undo after a reversible change.',
      'Confirmation for copy, save or share.',
      'One short line and at most one action.',
      'Use `role="status"` so it is announced without stealing focus.',
    ],
    avoid: [
      'Errors that need a decision. Use a dialog with a clear next step.',
      'Stacking more than one toast.',
      'Auto-dismissing information people must read.',
      'Using a toast as the only feedback for a destructive action.',
    ],
    anatomy: [
      ['Pebble', 'A gray glass pill with 24px radius and low elevation.'],
      ['Message', 'One line, 13.5px, ink from the theme.'],
      ['Action', 'A bold text button with a soft hover fill.'],
      ['Timer', '4s default; paused on hover or focus.'],
    ],
    behavior: [
      'Enters with a translate and scale on the pop spring.',
      'Exits faster than it enters (260ms) so it never blocks the next action.',
      'The action is the last focusable element; after activation the toast closes.',
      'The progress timer is reset when the message changes.',
    ],
    accessibility: [
      'Container: `role="status"` with `aria-live="polite"`.',
      'Do not move focus to the toast.',
      'Pause the timer on hover and focus.',
      'The action must be reachable by keyboard and must close the toast.',
    ],
    props: [
      { name: 'data-toast', type: 'attribute', default: '—', description: 'Root hook for the controller.' },
      { name: 'data-duration', type: 'number', default: '4000', description: 'Visible duration in ms.' },
      { name: 'aria-live', type: '`polite`', default: '—', description: 'Announce without interrupting.' },
      { name: 'role', type: '`status`', default: '—', description: 'Required on the toast element.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'toast.html',
        code: `<div class="g-toast-stage">
  <div class="g-toast sg sg--gray is-visible" role="status" aria-live="polite"
       aria-atomic="true" data-toast>
    <span data-toast-msg>Palette copied</span>
    <button class="g-toast__action" type="button" data-toast-action>Undo</button>
  </div>
</div>`,
      },
      {
        lang: 'css',
        title: 'toast.css',
        code: `.g-toast {
  --sg-r: 24px;
  --sg-s: 0.6;
  min-height: 48px;
  padding: 0 16px 0 20px;
  display: inline-flex;
  align-items: center;
  gap: 20px;
  opacity: 0;
  scale: .84;
  translate: 0 26px;
  transition: translate .26s ease, scale .26s ease, opacity .2s linear .05s;
}

.g-toast.is-visible {
  opacity: 1;
  scale: 1;
  translate: 0 0;
  transition: translate .58s var(--sg-spring-pop),
              scale .58s var(--sg-spring-pop),
              opacity .15s linear;
}`,
      },
      {
        lang: 'js',
        title: 'toast.js',
        code: `let timer;
const toast = document.querySelector('[data-toast]');

export function showToast(message, action, onAction, duration = 4000) {
  toast.querySelector('[data-toast-msg]').textContent = message;
  const button = toast.querySelector('[data-toast-action]');
  button.textContent = action || '';
  button.hidden = !action;
  button.onclick = () => {
    onAction?.();
    hide();
  };

  toast.classList.add('is-visible');
  clearTimeout(timer);
  timer = setTimeout(hide, duration);
}

function hide() {
  toast.classList.remove('is-visible');
  clearTimeout(timer);
}

toast.addEventListener('pointerenter', () => clearTimeout(timer));
toast.addEventListener('pointerleave', () => (timer = setTimeout(hide, 1400)));`,
      },
    ],
    related: ['button', 'theme-switcher', 'fab'],
  },
  {
    slug: 'fab',
    name: 'FAB speed-dial',
    tagline: 'A speed-dial that blossoms five actions.',
    description:
      'The plus morphs into a cross, five amber pills spring upward on a 42ms stagger, and the rest of the scene dims. It is a small piece of choreography, not a menu.',
    category: 'Actions',
    since: '1.0.0',
    usage: [
      'A create menu on mobile or in a canvas app.',
      'Three to five related actions with short labels.',
      'When one action deserves to be physically present at all times.',
    ],
    avoid: [
      'More than five items. The stack becomes a list with extra steps.',
      'Desktop primary navigation. A visible toolbar is faster.',
      'Hiding the only action behind the FAB.',
    ],
    anatomy: [
      ['Trigger', 'A 62px amber pebble; the plus rotates 135° to become a cross.'],
      ['Items', '46px amber pills with icons and labels, staggered by `--i`.'],
      ['Scrim', 'Optional dim and blur of siblings while open.'],
      ['State', '`aria-expanded` and `aria-controls` on the trigger.'],
    ],
    behavior: [
      'Items spring up from 0.72 scale and 22px below, 42ms apart.',
      'The trigger morphs from a 26px squircle to a 32px circle.',
      'Clicking an item closes the menu and fires a toast.',
      'Escape closes the menu and returns focus to the trigger.',
    ],
    accessibility: [
      'Trigger: `aria-expanded`, `aria-controls`, `aria-label="Create"`.',
      'Closed items must be `visibility: hidden` or `inert`, not just transparent.',
      'Move focus to the first item when the menu opens; Escape restores it.',
      'Keep labels visible; icon-only speed-dials fail at five items.',
    ],
    props: [
      { name: 'aria-expanded', type: 'boolean', default: 'false', description: 'Trigger state.' },
      { name: '`--i`', type: 'number', default: '0', description: 'Stagger index on each item.' },
      { name: '`--sg-r`', type: 'length', default: '26px', description: 'Trigger radius; 32px when open.' },
      { name: 'data-fab', type: 'attribute', default: '—', description: 'Root controller hook.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'fab.html',
        code: `<div class="g-fab" data-fab>
  <div class="g-fab__menu" id="fab-menu">
    <button class="g-fab__item sg sg--amber sg--button sg--ripple" style="--i: 0" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="18" r="2.5"/><circle cx="18" cy="16" r="2.5"/><path d="M9.5 18V7l11-2v11"/></svg>
      Audio
    </button>
    <button class="g-fab__item sg sg--amber sg--button sg--ripple" style="--i: 1" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m4 17 5-4 4 3 3-2 4 4"/></svg>
      Image
    </button>
    <button class="g-fab__item sg sg--amber sg--button sg--ripple" style="--i: 2" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 20 4-.8 11-11a2.2 2.2 0 0 0-3.1-3.1l-11 11z"/><path d="m13.5 6.5 4 4"/></svg>
      Drawing
    </button>
    <button class="g-fab__item sg sg--amber sg--button sg--ripple" style="--i: 3" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>
      List
    </button>
    <button class="g-fab__item sg sg--amber sg--button sg--ripple" style="--i: 4" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6h14M5 11h14M5 16h9"/></svg>
      Text
    </button>
  </div>
  <button class="g-fab__btn sg sg--coral sg--button sg--ripple" type="button"
          aria-label="Create" aria-expanded="false" aria-controls="fab-menu">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
  </button>
</div>`,
      },
      {
        lang: 'css',
        title: 'fab.css',
        code: `.g-fab__item {
  opacity: 0;
  scale: .72;
  translate: 0 22px;
  visibility: hidden;
  transition: opacity .18s ease calc((4 - var(--i)) * 22ms),
              scale .22s ease calc((4 - var(--i)) * 22ms),
              translate .22s ease calc((4 - var(--i)) * 22ms),
              visibility 0s linear .3s;
}

.g-fab.is-open .g-fab__item {
  opacity: 1;
  scale: 1;
  translate: 0 0;
  visibility: visible;
  transition: opacity .3s ease calc(var(--i) * 42ms + 30ms),
              scale .55s var(--sg-spring-pop) calc(var(--i) * 42ms + 30ms),
              translate .55s var(--sg-spring-pop) calc(var(--i) * 42ms + 30ms),
              visibility 0s;
}

.g-fab.is-open .g-fab__btn { --sg-r: 32px; }
.g-fab.is-open .g-fab__btn svg { rotate: 135deg; }`,
      },
      {
        lang: 'js',
        title: 'fab.js',
        code: `const fab = document.querySelector('[data-fab]');
const trigger = fab.querySelector('.g-fab__btn');
const items = [...fab.querySelectorAll('.g-fab__item')];

function setOpen(open) {
  fab.classList.toggle('is-open', open);
  trigger.setAttribute('aria-expanded', String(open));
  if (open) items[0].focus();
}

trigger.addEventListener('click', () => {
  setOpen(!fab.classList.contains('is-open'));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && fab.classList.contains('is-open')) {
    setOpen(false);
    trigger.focus();
  }
});`,
      },
    ],
    related: ['button', 'toast', 'chips'],
  },
  {
    slug: 'card',
    name: 'Card',
    tagline: 'A layered panel for grouped content.',
    description:
      'A frosted card with an icon puck, tags, an avatar stack and one action. It shows how the material behaves at large sizes — and where the frosting should stop.',
    category: 'Content',
    since: '1.0.0',
    usage: [
      'Project or document summaries.',
      'Media previews with a small amount of metadata.',
      'One action per card, aligned to the bottom edge.',
      'One level of glass nesting at most.',
    ],
    avoid: [
      'Long-form reading inside glass. Use a paper surface and let glass frame it.',
      'Nested glass cards. Two layers of frost turn into noise.',
      'Dense tables or forms inside a card.',
    ],
    anatomy: [
      ['Puck', 'A small amber glass tile for the icon.'],
      ['Header', 'Serif title, mono subtitle, a quiet overflow menu.'],
      ['Body', 'Two or three lines of 13px copy, never a paragraph wall.'],
      ['Footer', 'Avatar stack, tags and one call to action.'],
    ],
    behavior: [
      'Hover lifts the whole card 3px on the site; the material itself stays still.',
      'The overflow button gets a circular hover fill, not a glass surface.',
      'Tags are low-contrast white chips, deliberately quieter than buttons.',
      'The card keeps its radius while the interior aligns to a 20px gutter.',
    ],
    accessibility: [
      'Use an `<article>` or `<li>`; the card is not a button.',
      'If the whole card is clickable, add a real link in the title and a stretched hit area.',
      'The overflow menu needs a label and a keyboard path.',
      'Decorative avatars are `aria-hidden`; the people count is text.',
    ],
    props: [
      { name: 'class', type: '`sg sg--card g-card`', default: '—', description: 'Material, pigment and recipe.' },
      { name: '`--sg-r`', type: 'length', default: '26px', description: 'Card radius.' },
      { name: '`--sg-s`', type: 'number', default: '0.9', description: 'Tumbled wobble.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'card.html',
        code: `<article class="g-card sg sg--card">
  <div class="g-card__top">
    <div class="g-card__icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20"/></svg>
    </div>
    <div>
      <h3 class="g-card__title">Tide pool study</h3>
      <p class="g-card__sub">Field notes · 04</p>
    </div>
    <button class="g-card__more" type="button" aria-label="Project actions"
            aria-expanded="false" aria-haspopup="menu">
      <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>
    </button>
  </div>

  <p class="g-card__body">
    Six pigments sampled at the morning low tide, with the caustic shadows
    measured at three sun angles.
  </p>

  <div class="g-card__tags">
    <span class="g-card__tag">Color</span>
    <span class="g-card__tag">Optics</span>
    <span class="g-card__tag">Field</span>
  </div>

  <div class="g-card__foot">
    <div class="g-card__avatars" aria-hidden="true">
      <span class="g-card__avatar"></span><span class="g-card__avatar"></span><span class="g-card__avatar"></span>
    </div>
    <span class="g-card__sub">3 collaborators</span>
    <button class="g-card__cta" type="button">
      Open <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>
    </button>
  </div>
</article>`,
      },
      {
        lang: 'css',
        title: 'card.css',
        code: `.g-card {
  --sg-r: 26px;
  --sg-s: 0.9;
  max-width: 360px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.g-card__top { display: flex; align-items: center; gap: 11px; }
.g-card__icon { width: 42px; height: 42px; border-radius: 13px 10px 13px 11px; }
.g-card__title { font-family: var(--font-serif); font-size: 16.5px; letter-spacing: -.02em; }
.g-card__body { font-size: 13px; line-height: 1.5; opacity: .82; }
.g-card__foot { display: flex; align-items: center; gap: 8px;
                padding-top: 12px; border-top: 1px solid color-mix(in srgb, currentColor 13%, transparent); }`,
      },
    ],
    related: ['media-player', 'button', 'toast'],
  },
  {
    slug: 'theme-switcher',
    name: 'Theme switcher',
    tagline: 'Cross-fade twelve pigments in a radial wave.',
    description:
      'A row of pigment swatches inside a glass pill. Changing a theme sets one attribute; the wave is a per-element transition delay computed from the click distance.',
    category: 'Navigation',
    since: '1.0.0',
    usage: [
      'Letting people choose a palette on a demo, docs site or app.',
      'A site-wide preference stored in `localStorage`.',
      'Three to five distinct themes maximum; more becomes a color picker, not a switch.',
      'Pair with the theme name, not just the swatch.',
    ],
    avoid: [
      'Color-only distinction. Add a ring, a check or a label.',
      'Themes that change the meaning of a color (red = danger must stay red).',
      'Switching the theme automatically with no undo.',
    ],
    anatomy: [
      ['Pill', 'A white glass bar with three 30px swatches.'],
      ['Swatch', 'A pigment gradient with a specular highlight and an inset rim.'],
      ['Selected', 'A 1.5px current-color ring and a small center dot.'],
      ['Wave', 'Per-element `--sg-td` delays on the color transition.'],
    ],
    behavior: [
      'Swatches lift and scale on hover; the selected one stays 1px high.',
      'The theme attribute changes immediately; the color transitions take 750ms.',
      'Wave delays max out at 480ms, so the whole page settles in under a second.',
      'The preference is stored and restored before first paint.',
    ],
    accessibility: [
      'Wrap in `role="group"` with an `aria-label="Theme"`.',
      'Each swatch is a button with `aria-pressed` and an accessible name.',
      'Do not indicate selection with color alone — the ring and center dot are required.',
      'Respect `prefers-color-scheme` only as the initial default, never override a stored choice.',
    ],
    props: [
      { name: 'data-theme-value', type: 'string', default: '—', description: 'Theme id applied to `<html>`.' },
      { name: 'aria-pressed', type: 'boolean', default: 'false', description: 'Selected swatch.' },
      { name: '`--sg-td`', type: 'time', default: '0s', description: 'Wave delay written by the controller.' },
      { name: '`--sg-r`', type: 'length', default: '999px', description: 'Pill radius.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'switcher.html',
        code: `<div class="g-theme-pill sg sg--white" role="group" aria-label="Theme">
  <button class="g-theme-pill__swatch" type="button" aria-pressed="true"
          aria-label="Sea glass" data-theme-value="sea"
          style="--a: #aee9e0; --b: #f0897e"></button>
  <button class="g-theme-pill__swatch" type="button" aria-pressed="false"
          aria-label="Dune glass" data-theme-value="dune"
          style="--a: #f3b88b; --b: #f1c468"></button>
  <button class="g-theme-pill__swatch" type="button" aria-pressed="false"
          aria-label="Mineral glass" data-theme-value="mineral"
          style="--a: #b0c4ec; --b: #cbd2de"></button>
</div>`,
      },
      {
        lang: 'css',
        title: 'switcher.css',
        code: `.g-theme-pill__swatch {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background:
    radial-gradient(ellipse 70% 60% at 30% 10%, rgba(255,255,255,.9), transparent 60%),
    linear-gradient(160deg, var(--a), var(--b));
  box-shadow: inset 0 1px 1px rgba(255,255,255,.7),
              0 2px 5px -2px rgba(30,30,20,.4);
}

.g-theme-pill__swatch[aria-pressed="true"]::after {
  content: '';
  position: absolute;
  inset: -3.5px;
  border-radius: 50%;
  border: 1.5px solid currentColor;
}`,
      },
      {
        lang: 'js',
        title: 'wave.js',
        code: `function setTheme(id, origin) {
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
  localStorage.setItem('sg-theme', id);

  setTimeout(() => {
    for (const piece of pieces) piece.style.removeProperty('--sg-td');
  }, 1700);
}`,
      },
    ],
    related: ['toggle', 'nav-pill', 'button'],
  },
  {
    slug: 'switch',
    name: 'Switch',
    tagline: 'An on/off pill whose frosted thumb stretches as it crosses.',
    description:
      'A binary setting control built on a single glass track. Turning it on cross-fades the track pigment while a sunlit porcelain thumb glides across on the pop spring.',
    category: 'Actions',
    since: '1.0.0',
    usage: [
      'Instant boolean preferences that take effect immediately without a Submit button.',
      'Settings rows paired with a clear visible label beside the control.',
      'Mint for the default on state; coral or blue when grouping related system controls.',
    ],
    avoid: [
      'Form fields that require submitting later — use a native checkbox instead.',
      'Actions with more than two states; reach for Segmented control or Tabs.',
      'Using color alone to communicate on/off without thumb position movement.',
    ],
    anatomy: [
      ['Track', 'A 64 × 36px pill (`--sg-r: 999px`) that cross-fades from neutral gray to the active pigment.'],
      ['Thumb', 'A 28px white porcelain disc with a top-left catchlight and subtle inner shadow.'],
      ['Stretch', 'On active press, the thumb widens from 28px to 34px before snapping across.'],
      ['State', '`role="switch"` and `aria-checked="true|false"` drive both visuals and screen readers.'],
    ],
    behavior: [
      'Click, Space or Enter toggles `aria-checked` and plays a crisp tactile tap.',
      'The thumb glides 28px on `--sg-spring-pop` with a soft overshoot.',
      'Pressing and holding widens the thumb so it feels eager to travel.',
      'Under `prefers-reduced-motion`, the thumb settles immediately without overshoot.',
    ],
    accessibility: [
      'Use a real `<button type="button" role="switch" aria-checked="true|false">`.',
      'Always provide an accessible label via visible text (`aria-labelledby`) or `aria-label`.',
      'Never rely solely on track color — the thumb position changes clearly between left and right.',
      'Focus ring renders outside the pill with high contrast in both Day and Dusk modes.',
    ],
    props: [
      { name: 'class', type: '`g-switch sg sg--gray sg--button`', default: 'required', description: 'Track material, geometry and press behavior.' },
      { name: 'role', type: '`"switch"`', default: 'required', description: 'Exposes switch semantics to assistive technology.' },
      { name: 'aria-checked', type: 'boolean', default: 'false', description: 'Controls both the checked pigment and thumb offset.' },
      { name: 'modifier', type: '`g-switch--coral | --blue | --amber | --sm`', default: 'mint', description: 'Active pigment override or compact 48 × 28px size.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'switch.html',
        code: `<button class="g-switch sg sg--gray sg--button" type="button"
        role="switch" aria-checked="true" aria-label="Pointer light" data-switch>
  <span class="g-switch__thumb" aria-hidden="true"></span>
</button>`,
      },
      {
        lang: 'css',
        title: 'switch.css',
        code: `.g-switch {
  --sg-r: 999px;
  --sg-s: 0.4;
  width: 64px;
  height: 36px;
  padding: 4px;
}

.g-switch[aria-checked="true"] {
  --sg-a: var(--sg-mint-a);
  --sg-b: var(--sg-mint-b);
  --sg-ink: var(--sg-mint-i);
}

.g-switch__thumb {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(180deg, #fff, #f3f1ec);
  transition: translate var(--sg-t-pop) var(--sg-spring-pop),
              width var(--sg-t-snap) var(--sg-spring-snap);
}

.g-switch[aria-checked="true"] .g-switch__thumb { translate: 28px 0; }`,
      },
      {
        lang: 'js',
        title: 'switch.js',
        code: `document.addEventListener('click', (event) => {
  const sw = event.target.closest('[data-switch]');
  if (!sw) return;
  const next = sw.getAttribute('aria-checked') !== 'true';
  sw.setAttribute('aria-checked', String(next));
});`,
      },
    ],
    related: ['toggle', 'segmented', 'slider'],
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    tagline: 'A frosted rail whose glass lens stretches between views.',
    description:
      'Switch between closely related views in place. The active tab sits on a sunlit porcelain lens that stretches across the travel span with the Web Animations API before settling on the pop spring.',
    category: 'Navigation',
    since: '1.0.0',
    usage: [
      'Two to five sibling views of the same subject (Preview / Code, Light / Frost / Springs).',
      'Keep labels to one or two words so the rail never wraps awkwardly.',
      'Pair the tab rail with matching `role="tabpanel"` containers.',
    ],
    avoid: [
      'Site-wide navigation between separate routes — use links or Nav pill.',
      'More than five tabs in one rail on mobile viewports.',
      'Hiding critical form errors inside an inactive tab panel.',
    ],
    anatomy: [
      ['Rail', 'A pill `.g-tabs__list` carrying `.sg` and a pigment slot such as `.sg--mint`.'],
      ['Lens', 'An absolutely positioned porcelain indicator behind the active tab button.'],
      ['Tab button', 'Native `<button role="tab">` with roving `tabindex` and `aria-selected`.'],
      ['Panel', 'Associated `<div role="tabpanel">` linked via `aria-controls` / `aria-labelledby`.'],
    ],
    behavior: [
      'Selecting a new tab stretches the lens across the full span between old and new positions (`scale: 1 0.88`), then settles on `--sg-spring-pop`.',
      'ArrowLeft, ArrowRight, Home and End move focus and selection across tabs.',
      'ResizeObserver keeps the lens aligned when fonts finish loading or the viewport resizes.',
      'Under `prefers-reduced-motion`, the lens moves cleanly without elastic stretch.',
    ],
    accessibility: [
      'Implements the WAI-ARIA Tabs pattern: `role="tablist"`, `role="tab"`, `role="tabpanel"`.',
      'Only the active tab is in the Tab order (`tabindex="0"`); inactive tabs use `tabindex="-1"`.',
      'Each tab links to its panel with `aria-controls` and each panel references its tab via `aria-labelledby`.',
      'Inactive panels use the native `hidden` attribute so screen readers and keyboard focus skip them.',
    ],
    props: [
      { name: 'data-tabs', type: 'attribute', default: 'required', description: 'Root container wired by the tabs controller.' },
      { name: 'data-tab-item', type: 'attribute', default: 'required', description: 'Interactive `<button role="tab">` inside the rail.' },
      { name: 'data-tab-panel', type: 'attribute', default: 'required', description: 'Panel toggled in sync with its matching tab.' },
      { name: 'aria-selected', type: 'boolean', default: 'false', description: 'Marks the currently active tab.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'tabs.html',
        code: `<div class="g-tabs" data-tabs>
  <div class="g-tabs__list sg sg--mint" role="tablist" aria-label="Material">
    <span class="g-tabs__lens" aria-hidden="true"></span>
    <button class="g-tabs__tab" type="button" role="tab" aria-selected="true"
            tabindex="0" data-tab-item>Light</button>
    <button class="g-tabs__tab" type="button" role="tab" aria-selected="false"
            tabindex="-1" data-tab-item>Frost</button>
    <button class="g-tabs__tab" type="button" role="tab" aria-selected="false"
            tabindex="-1" data-tab-item>Springs</button>
  </div>
  <div class="g-tabs__panel sg sg--white" role="tabpanel" data-tab-panel>
    <strong>One light source</strong>
    <p>Every piece reads the same eased pointer vector.</p>
  </div>
  <div class="g-tabs__panel sg sg--white" role="tabpanel" hidden data-tab-panel>
    <strong>Three grain fields</strong>
    <p>Inline SVG sparkle, tooth and cloud mottling.</p>
  </div>
  <div class="g-tabs__panel sg sg--white" role="tabpanel" hidden data-tab-panel>
    <strong>Real damped springs</strong>
    <p>Sampled mass-spring step responses in CSS linear().</p>
  </div>
</div>`,
      },
      {
        lang: 'css',
        title: 'tabs.css',
        code: `.g-tabs__list {
  --sg-r: 999px;
  position: relative;
  display: inline-flex;
  padding: 5px;
}

.g-tabs__lens {
  position: absolute;
  top: 5px;
  bottom: 5px;
  border-radius: 999px;
  background: linear-gradient(180deg, #fff, #f6f4ef);
  z-index: 1;
  pointer-events: none;
}`,
      },
      {
        lang: 'js',
        title: 'tabs.js',
        code: `function glideLens(lens, tab) {
  const from = lens.offsetLeft, fw = lens.offsetWidth || tab.offsetWidth;
  const to = tab.offsetLeft, tw = tab.offsetWidth;
  lens.style.left = to + 'px';
  lens.style.width = tw + 'px';
  const lo = Math.min(from, to), hi = Math.max(from + fw, to + tw);
  lens.animate([
    { left: from + 'px', width: fw + 'px', scale: '1 1' },
    { left: lo + 'px', width: (hi - lo) + 'px', scale: '1 0.88', offset: 0.36 },
    { left: to + 'px', width: tw + 'px', scale: '1 1' }
  ], { duration: 540 });
}`,
      },
    ],
    related: ['segmented', 'nav-pill', 'card'],
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    tagline: 'A backlit glass sheet that rises over a dimmed room.',
    description:
      'Built directly on the native `<dialog>` element. Opening it dims and softly blurs the page while the frosted glass sheet springs into place with native focus trapping and Escape dismissal.',
    category: 'Content',
    since: '1.0.0',
    usage: [
      'Focused decisions, confirmations and compact forms that need full attention.',
      'Use `sg--white` for calm dialogs and `sg--coral` with `role="alertdialog"` for destructive alerts.',
      'Always include a clear close button and a non-destructive Cancel path.',
    ],
    avoid: [
      'Stacking dialogs on top of dialogs.',
      'Long scrolling documents — link to a dedicated page instead.',
      'Custom `<div>` overlays that re-implement focus trapping poorly; let `<dialog>` do the work.',
    ],
    anatomy: [
      ['Sheet', 'Native `<dialog class="g-dialog sg sg--white">` with raised elevation (`--sg-d: 1.45`).'],
      ['Backdrop', 'Native `::backdrop` with warm dark scrim and `backdrop-filter: blur(8px)`.'],
      ['Header', 'Title referenced by `aria-labelledby` plus a 32px circular dismiss button.'],
      ['Footer', 'Right-aligned Sea Glass action buttons with Cancel before the primary verb.'],
    ],
    behavior: [
      'Calls `dialog.showModal()` so the browser handles top-layer stacking, focus trapping and `inert` background.',
      'Rises 18px and scales from `0.9` to `1` on `--sg-spring-pop`.',
      'Clicking the dimmed backdrop or pressing Escape dismisses cleanly and restores focus to the trigger.',
    ],
    accessibility: [
      'Native `<dialog>` provides top-layer focus trapping and inert background automatically.',
      'Label every dialog with `aria-labelledby` pointing to its heading; use `role="alertdialog"` for destructive prompts.',
      'Closing the dialog always returns focus to the button that opened it.',
      'Backdrop blur and entry animation collapse under `prefers-reduced-motion`.',
    ],
    props: [
      { name: 'class', type: '`g-dialog sg sg--{slot}`', default: 'required', description: 'Dialog sheet styling on a native `<dialog>`.' },
      { name: 'data-dialog-open', type: 'string (id)', default: '—', description: 'Trigger attribute matching the target dialog `id`.' },
      { name: 'data-dialog-close', type: 'attribute', default: '—', description: 'Closes the nearest ancestor dialog.' },
      { name: 'role', type: '`"dialog" | "alertdialog"`', default: 'dialog', description: 'Use `alertdialog` when confirmation is required.' },
    ],
    snippets: [
      {
        lang: 'html',
        title: 'dialog.html',
        code: `<button class="sg sg--mint sg--button sg--ripple g-btn"
        type="button" data-dialog-open="export-dlg">
  Open dialog
</button>

<dialog class="g-dialog sg sg--white" id="export-dlg"
        aria-labelledby="export-title" data-dialog>
  <div class="g-dialog__head">
    <h3 class="g-dialog__title" id="export-title">Export theme?</h3>
    <button class="g-dialog__close" type="button"
            data-dialog-close aria-label="Close">×</button>
  </div>
  <p class="g-dialog__body">
    Your 36 tokens will be packaged into one CSS block.
  </p>
  <div class="g-dialog__foot">
    <button class="sg sg--gray sg--button g-btn g-btn--sm"
            type="button" data-dialog-close>Cancel</button>
    <button class="sg sg--mint sg--button g-btn g-btn--sm"
            type="button" data-dialog-confirm="Exported">Export</button>
  </div>
</dialog>`,
      },
      {
        lang: 'css',
        title: 'dialog.css',
        code: `.g-dialog {
  --sg-r: 30px;
  --sg-d: 1.45;
  width: min(440px, calc(100vw - 32px));
  padding: 24px;
  display: none;
  flex-direction: column;
  gap: 14px;
}

.g-dialog[open] {
  display: flex;
  animation: g-dialog-in var(--sg-t-pop) var(--sg-spring-pop) both;
}

.g-dialog::backdrop {
  background: rgba(28, 25, 20, 0.36);
  backdrop-filter: blur(8px);
}`,
      },
      {
        lang: 'js',
        title: 'dialog.js',
        code: `document.addEventListener('click', (event) => {
  const open = event.target.closest('[data-dialog-open]');
  if (open) document.getElementById(open.dataset.dialogOpen)?.showModal();

  const close = event.target.closest('[data-dialog-close]');
  if (close) close.closest('dialog')?.close();
});`,
      },
    ],
    related: ['card', 'toast', 'button'],
  },
]

export const COMPONENT_GROUPS = [
  { label: 'Actions', slugs: ['button', 'toggle', 'switch', 'fab'] },
  { label: 'Input', slugs: ['segmented', 'slider', 'chips', 'search-ai'] },
  { label: 'Navigation', slugs: ['tabs', 'nav-pill', 'theme-switcher'] },
  { label: 'Content', slugs: ['media-player', 'toast', 'card', 'dialog'] },
]

export const COMPONENT_MAP = Object.fromEntries(COMPONENTS.map((component) => [component.slug, component]))
