# Design System

---

## 1. Design System Metadata

- **Name:** Tessel Desk
- **Display Name:** Tessel Desk - Design System
- **Source Project:** `projects/1090532476783671569` (`Agent Desk Design System`, `DESIGN_V2`)
- **Design System Asset:** `assets/canvas_node_node_7603610172362342845` (`version: 1`, `source: "harness"`)
- **Primary Mode:** Light Mode (`#f5f1e8` Cream ground, `#17140f` Espresso ink)
- **Secondary Mode:** Dark Mode (`#15120e` ground, `#f3ede1` ink)
- **Source Document:** `.stitch/DESIGN.md`

---

## 2. Design Tokens

### 2.1 Colors

#### Named Brand & Accent Tokens

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `color.brand.vermilion` | `#e5452b` | Brand Frame & Active Accent | Outer frame, active wires, hover border/glow, alert dot | Section 4 |
| `color.brand.vermilionInk` | `#c9341c` | Accessible Brand Ink / Fill | Primary CTA fill, accessible red accents (`>= 4.5:1`) | Section 4 |
| `color.brand.mint` | `#c4ecd6` | Secondary / Live Status Surface | Success/live badge surface | Section 4 |
| `color.brand.mintInk` | `#1e5c3e` | Secondary Ink | Text/icons on Mint surfaces | Section 4 |
| `color.brand.emerald` | `#2a9a63` | Live Telemetry Indicator | Live availability dot, shipped indicator | Section 4 |
| `color.brand.peach` | `#ffd2b5` | Warm Ambient Highlight | Stat card highlight (`card-action`), closing CTA | Section 4 |
| `color.brand.espresso` | `#17140f` | Primary Ink / Dark Anchor | Light-mode primary ink, dark secondary button fill | Section 4 |

#### Light Mode Semantic Tokens (Primary)

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `color.light.primary` | `#c9341c` | Primary interactive fill/ink | Primary buttons, red display accents | Section 4 |
| `color.light.onPrimary` | `#ffffff` | Contrast ink on primary | Primary button labels & icons | Section 4 |
| `color.light.primaryContainer` | `#ffdad3` | Tinted primary container | Subtle primary surface | Section 4 |
| `color.light.onPrimaryContainer` | `#3f0300` | Ink on primary container | Text/icons on `primary-container` | Section 4 |
| `color.light.secondary` | `#1e5c3e` | Secondary accent ink | Secondary emphasis & Mint ink | Section 4 |
| `color.light.onSecondary` | `#ffffff` | Contrast ink on secondary | Text/icons on `secondary` | Section 4 |
| `color.light.secondaryContainer` | `#c4ecd6` | Mint status container | Success/status badge background | Section 4 |
| `color.light.onSecondaryContainer` | `#1e5c3e` | Ink on secondary container | Badge text & icons | Section 4 |
| `color.light.tertiary` | `#ffd2b5` | Warm highlight surface | Stat/highlight cards | Section 4 |
| `color.light.onTertiary` | `#17140f` | Ink on tertiary | Text on Peach surfaces | Section 4 |
| `color.light.surface` | `#f5f1e8` | Page background | Main Cream paper canvas | Section 4 |
| `color.light.surfaceContainer` | `#fffdf8` | Card surface | Ivory cards & panels | Section 4 |
| `color.light.surfaceContainerLow` | `#f4f0e7` | Recessed surface | Low-emphasis containers | Section 4 |
| `color.light.surfaceContainerHigh` | `#fffdf8` | Elevated card surface | Hero queue card (`card-elevated`) | Section 4 |
| `color.light.onSurface` | `#17140f` | Primary text | Headlines, titles, primary copy | Section 4 |
| `color.light.onSurfaceVariant` | `#6d665a` | Secondary / muted text | Subtitles, metadata, body descriptions | Section 4 |
| `color.light.outline` | `#a39b8c` | Strong border | High-contrast structural boundaries | Section 4 |
| `color.light.outlineVariant` | `#dcd6ca` | Hairline border | `1px` card borders, column & row dividers | Section 4 |
| `color.light.error` | `#ba1a1a` | Error state | Error text/border | Section 4 |
| `color.light.onError` | `#ffffff` | Contrast ink on error | Text on `error` fill | Section 4 |

#### Dark Mode Semantic Tokens

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `color.dark.primary` | `#ff6a4d` | Primary interactive fill/ink | Dark-mode primary accent | Section 4 |
| `color.dark.onPrimary` | `#17140f` | Contrast ink on primary | Dark-mode primary button text | Section 4 |
| `color.dark.primaryContainer` | `#8f1000` | Primary container | Dark-mode tinted container | Section 4 |
| `color.dark.onPrimaryContainer` | `#ffdad3` | Ink on primary container | Text on `primary-container` | Section 4 |
| `color.dark.secondary` | `#4cc38a` | Secondary accent | Dark-mode Mint/Emerald accent | Section 4 |
| `color.dark.onSecondary` | `#15120e` | Contrast ink on secondary | Text on `secondary` | Section 4 |
| `color.dark.secondaryContainer` | `#1c3a2b` | Secondary container | Dark-mode status badge surface | Section 4 |
| `color.dark.onSecondaryContainer` | `#b8ecd0` | Ink on secondary container | Text on `secondary-container` | Section 4 |
| `color.dark.tertiary` | `#5a2a1a` | Tertiary surface | Dark-mode warm highlight | Section 4 |
| `color.dark.onTertiary` | `#f3ede1` | Ink on tertiary | Text on `tertiary` | Section 4 |
| `color.dark.surface` | `#15120e` | Page background | Warm-espresso ground | Section 4 |
| `color.dark.surfaceContainer` | `#1f1a15` | Card surface | Dark-mode cards | Section 4 |
| `color.dark.surfaceContainerLow` | `#1a1612` | Recessed surface | Low-emphasis dark containers | Section 4 |
| `color.dark.surfaceContainerHigh` | `#29231c` | Elevated card surface | Dark-mode elevated cards | Section 4 |
| `color.dark.onSurface` | `#f3ede1` | Primary text | Dark-mode headlines & body | Section 4 |
| `color.dark.onSurfaceVariant` | `#b0a797` | Secondary text | Muted dark-mode copy | Section 4 |
| `color.dark.outline` | `#7a7265` | Strong border | Dark-mode structural outline | Section 4 |
| `color.dark.outlineVariant` | `#363028` | Hairline border | Dark-mode `1px` dividers | Section 4 |
| `color.dark.error` | `#ffb4ab` | Error state | Dark-mode error ink | Section 4 |
| `color.dark.onError` | `#410002` | Contrast ink on error | Text on `error` | Section 4 |

### 2.2 Typography

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `font.family.sans` | `Inter` | Editorial display & body font | Headlines, titles, paragraphs | Section 5 |
| `font.family.mono` | `JetBrains Mono` | Technical & telemetry font | Eyebrows, nav links, CTAs, tags, `tabular-nums` | Section 5 |
| `font.displayLg` | `Inter / 84px / 500 / 89px / -3.36px` | Hero display (desktop) | Primary hero headline | Section 5 |
| `font.displayLgMobile` | `Inter / 32px / 500 / 35px / -1.28px` | Hero display (mobile) | Mobile hero headline (`<= 760px`) | Section 5 |
| `font.displayMd` | `Inter / 52px / 500 / 57px / -1.56px` | Statement / stat display (desktop) | Editorial callouts, stat metrics | Section 5 |
| `font.displayMdMobile` | `Inter / 30px / 500 / 34px / -0.9px` | Statement / stat display (mobile) | Mobile callouts (`<= 760px`) | Section 5 |
| `font.headlineLg` | `Inter / 44px / 500 / 52px / -1.32px` | Major section headline (desktop) | Primary section headings | Section 5 |
| `font.headlineLgMobile` | `Inter / 26px / 500 / 31px / -0.78px` | Major section headline (mobile) | Mobile section headings (`<= 760px`) | Section 5 |
| `font.headlineMd` | `Inter / 40px / 500 / 44px / -1.2px` | Secondary section headline (desktop) | Secondary section headings | Section 5 |
| `font.headlineMdMobile` | `Inter / 26px / 500 / 30px / -0.78px` | Secondary section headline (mobile) | Mobile secondary headings (`<= 760px`) | Section 5 |
| `font.headlineSm` | `Inter / 30px / 500 / 35px / -0.75px` | Sub-section headline | Closing & sub-section headings | Section 5 |
| `font.titleLg` | `Inter / 20px / 500 / 26px / -0.2px` | Card / FAQ title | Card headers, FAQ section headers | Section 5 |
| `font.titleMd` | `Inter / 15px / 500 / 20px / -0.15px` | Row / node title | Queue rows, accordion questions, diagram nodes | Section 5 |
| `font.titleSm` | `Inter / 13.5px / 500 / 18px / -0.13px` | Compact title | Micro-headings, card subtitles | Section 5 |
| `font.bodyLg` | `Inter / 16px / 400 / 26px / 0px` | Lead body copy | Editorial intros, lead paragraphs | Section 5 |
| `font.bodyMd` | `Inter / 14px / 400 / 22px / 0px` | Standard body copy | Body text, accordion answers | Section 5 |
| `font.bodySm` | `Inter / 13px / 400 / 20px / 0px` | Secondary body copy | Status subtitles, footer links | Section 5 |
| `font.monoLg` | `JetBrains Mono / 11px / 500 / 16px / 1.54px` | Primary mono label | Uppercase eyebrows, CTAs, nav links | Section 5 |
| `font.monoMd` | `JetBrains Mono / 10px / 500 / 14px / 1.4px` | Medium mono label | Queue tags, step prefixes (`01 / Read`), inline chips | Section 5 |
| `font.monoSm` | `JetBrains Mono / 9.5px / 500 / 13px / 1.33px` | Micro mono label | Compact badges, tabular counters | Section 5 |

### 2.3 Spacing

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `space.xs` | `4px` | Micro gap | Icon-to-text spacing, tight badge padding | Section 6 |
| `space.sm` | `8px` | Small gap | Compact vertical stacking, small gaps | Section 6 |
| `space.md` | `16px` | Medium gap | Standard internal component spacing, list rows | Section 6 |
| `space.lg` | `24px` | Large padding | Card padding, base page margin | Section 6 |
| `space.xl` | `32px` | Extra-large gap | Container/column gaps | Section 6 |
| `space.2xl` | `48px` | Sub-section rhythm | Sub-section vertical separation | Section 6 |
| `space.3xl` | `64px` | Major group rhythm | Major block vertical spacing | Section 6 |
| `space.section` | `96px` | Section rhythm | Standard vertical spacing between sections (`56px`–`130px` range) | Section 6 |
| `space.pageMargin` | `24px` | Page margin | Base page margin token | Section 6 |
| `space.frame` | `clamp(8px, 2.4vw, 34px)` | Outer viewport frame | Thick vermilion frame border | Section 6 |
| `space.gutter` | `clamp(20px, 5vw, 64px)` | Fluid horizontal gutter | Inner page horizontal padding | Section 6 |

### 2.4 Border Radius

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `radius.none` | `0px` | Architectural sharp corner | Containers, split-box CTAs, cards, diagram panels, accordions | Section 7 |
| `radius.xs` | `3px` | Micro radius | Inline action chips (`Sign off`) | Section 7 |
| `radius.sm` | `5px` | Small radius | Status icon wells, compact chips | Section 7 |
| `radius.default` | `6px` | Default small radius | Diagram icon badges | Section 7 |
| `radius.md` | `12px` | Medium radius | Defined in `rounded` scale | Section 7 |
| `radius.lg` | `14px` | Hub radius | Central Tessel hub container | Section 7 |
| `radius.xl` | `20px` | Hub pulse radius | Central Tessel hub outer pulse ring | Section 7 |
| `radius.full` | `9999px` | Circular | Status dots (`badge-dot`, `badge-dot-alert`) | Section 7 |

### 2.5 Borders

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `border.hairline` | `1px solid outline-variant` | Primary structural hairline | Cards, vertical process dividers, accordion rows, scrolled nav bottom | Section 8 |
| `border.outline` | `1px solid outline` | High-contrast boundary | Stronger structural boundaries | Section 8 |
| `border.activeHover` | `1px solid #e5452b` | Interactive highlight border | Hovered diagram nodes (`card-interactive-2`) | Section 8 |
| `border.outerFrame` | `clamp(8px, 2.4vw, 34px) solid #e5452b` | Signature viewport frame | Outer page perimeter | Section 8 |

### 2.6 Shadows and Elevation

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `shadow.none` | `none` | Flat hairline surface | Default cards, process columns, accordions | Section 9 |
| `shadow.queueCard` | `0 30px 60px -30px rgba(60, 30, 10, 0.28)` | Hero queue elevation | `card-elevated` above perspective room grid | Section 9 |
| `shadow.stickyNav` | `0 18px 30px -26px rgba(60, 30, 10, 0.4)` | Scrolled header elevation | Sticky navigation when scrolled past top | Section 9 |
| `shadow.hoverGlow` | `0 10px 24px -14px rgba(229, 69, 43, 0.55)` | Interactive node hover | `card-interactive-2` on hover | Section 9 |

### 2.7 Breakpoints

| Token Name | Value | Purpose | Usage | Source in DESIGN.md |
|---|---|---|---|---|
| `breakpoint.desktop` | `>= 981px` | Desktop layout | 4-col steps, 3-col flow diagram, 2-col FAQ, 5-col footer | Section 11 |
| `breakpoint.tablet` | `761px – 980px` | Tablet layout | Mobile nav drawer, 2x2 steps grid, 3-col footer | Section 11 |
| `breakpoint.mobile` | `<= 760px` | Mobile layout | 1-col stack, vertical S-curve flow, mobile type tokens, hide ghost panels | Section 11 |

### 2.8 Z-Index

Not defined in `.stitch/DESIGN.md` (no z-index scale was specified in the Stitch design system asset).

---

## 3. Layout System

- **Container Max Width:** `1120px` centered **Fixed-Max-Width Grid**.
- **Outer Frame:** `#e5452b` solid frame of width `clamp(8px, 2.4vw, 34px)`.
- **Gutters:** `clamp(20px, 5vw, 64px)`.
- **Vertical Rhythm:** `space.section` (`96px`; observed range `56px`–`130px`).
- **Grid Structures:**
  - Process steps: 4 columns (`>= 981px`) -> 2x2 (`761px–980px`) -> 1 column (`<= 760px`), separated by `border.hairline`.
  - Flow diagram: 3 columns (`inputs -> hub -> outputs`) on desktop -> vertical stack with S-curve connectors on mobile (`<= 760px`).
  - FAQ split: `0.8fr / 1.2fr` two-column split on desktop.
  - Footer: 5 columns (desktop) -> 3 columns (tablet).

---

## 4. Component System

Only component families directly documented in `.stitch/DESIGN.md` are specified below.

### 4.1 Buttons (`@components/button.html`)

- **Purpose:** Trigger primary, secondary, inline, and icon actions.
- **Anatomy:** Split-box container (`button-primary`, `button-secondary`) with uppercase `JetBrains Mono` label compartment + arrow compartment; or compact chip (`button-tertiary`); or square icon container (`button-icon`).
- **Variants:** `button-primary`, `button-secondary`, `button-primary-disabled`, `button-tertiary` (`Sign off`), `button-icon`, `button-with-icon`.
- **Sizes:** `38px` height (`button-primary`, `button-secondary`, `button-with-icon`); `20px` height (`button-tertiary`); `40px x 40px` (`button-icon`).
- **States:** Default, Hover (arrow nudge in `180ms` `cubic-bezier(0.22, 0.8, 0.24, 1)`), Disabled (`button-primary-disabled`).
- **Colors:** `primary` (`#c9341c`) / `on-primary` (`#ffffff`) for primary; `espresso` (`#17140f`) for secondary.
- **Radius & Borders:** `0px` (`radius.none`) on split-box CTAs; `3px`–`5px` (`radius.xs`–`radius.sm`) on `button-tertiary`.

### 4.2 Cards (`@components/card.html`)

- **Purpose:** Display live work queues, stat callouts, and interactive flow diagram nodes.
- **Variants:** `card-elevated` (Open Queue), `card-action` (Stat/Highlight e.g. `71%`), `card-interactive`, `card-interactive-2` (Diagram Node).
- **Colors:** `surface-container` / `surface-container-high` (`#fffdf8` light / `#1f1a15`–`#29231c` dark), `tertiary` (`#ffd2b5` light) for `card-action`.
- **Borders & Elevation:** `border.hairline` (`1px` `outline-variant`); `shadow.queueCard` on `card-elevated`; `border.activeHover` + `shadow.hoverGlow` on `card-interactive-2` hover.
- **Radius:** `0px` (`radius.none`) outer shell; `6px` (`radius.default`) internal icon badge on diagram nodes.

### 4.3 Badges (`@components/badge.html`)

- **Purpose:** Convey live status, numeric telemetry, and alerts with redundant non-color cues.
- **Variants:** `badge-numeric`, `badge-status`, `badge-success`, `badge-dot`, `badge-dot-alert`.
- **Typography:** `font.monoMd` / `font.monoSm` with `tabular-nums`.
- **Colors:** `secondary-container` (`#c4ecd6`) + `on-secondary-container` (`#1e5c3e`) for `badge-success`; `color.brand.emerald` (`#2a9a63`) for `badge-dot`; `color.brand.vermilion` (`#e5452b`) for `badge-dot-alert`.
- **Radius:** `radius.full` (`9999px`) for dots; `radius.xs`–`radius.sm` (`3px`–`5px`) for status chips.

### 4.4 Accordion (`@components/accordion.html`)

- **Purpose:** Disclose FAQ answers and structured technical details.
- **Variants:** `accordion-single`, `accordion-group`.
- **Typography:** `font.titleMd` (`15px` Inter) for trigger question; `font.bodyMd` (`14px` Inter) for answer.
- **Borders & Radius:** `border.hairline` (`1px` `outline-variant`) dividers, `radius.none` (`0px`).
- **Motion:** `accordion-expand` (`550ms`, `0ms` delay, `cubic-bezier(0.22, 0.8, 0.24, 1)`).

### 4.5 Typography Specimens (`@components/typography.html`)

- **Variants:** `typography-display`, `typography-body`, `typography-label`.
- **Rules:** Sentence case for display/body; uppercase `JetBrains Mono` with `1.33px`–`1.54px` tracking for labels.

### 4.6 Navigation (Observed in `DESIGN.md` Sections 9, 10, 11)

- **Behavior:** Sticky top navigation bar on desktop (`>= 981px`), gaining `border.hairline` bottom border and `shadow.stickyNav` once scrolled; collapses to mobile drawer at `<= 980px`.

*(Unsupported component categories—Inputs, Forms, Tables, Modals, Dropdowns, Toasts/Alerts, Loading/Empty States—are omitted because they do not exist in `.stitch/DESIGN.md`.)*

---

## 5. Interaction States

- **Signature Curve:** `cubic-bezier(0.22, 0.8, 0.24, 1)` (exit curve: `cubic-bezier(0.3, 0, 1, 1)`).
- **Durations:**
  - `motion.stateChange`: `180ms` (0ms delay) — hover, button arrow nudge, card highlight
  - `motion.surfaceEnter`: `900ms` (0ms delay) — surface entrance
  - `motion.surfaceExit`: `450ms` (0ms delay, `cubic-bezier(0.3, 0, 1, 1)`) — surface exit
  - `motion.strokeDraw`: `1600ms` (`300ms` delay) — SVG stroke-draw icons & perspective room lines
  - `motion.accordionExpand`: `550ms` (0ms delay) — accordion reveal
- **Reduced Motion:** `prefers-reduced-motion: reduce` disables continuous loops/pulses, skips preloader, and reveals scroll-linked states immediately.

---

## 6. Responsive Rules

- **Desktop (`>= 981px`):** 4-column process steps, 3-column flow diagram, `0.8fr / 1.2fr` FAQ split, 5-column footer, desktop display/headline tokens.
- **Tablet (`761px – 980px`):** Nav collapses to mobile drawer; process steps reflow to `2x2`; footer switches to 3 columns.
- **Mobile (`<= 760px`):** Flow diagram stacks vertically with S-curve connectors; parallax ghost panels hide; process steps and stat grids become 1-column; mobile display/headline tokens activate; outer vermilion frame scales via `clamp(8px, 2.4vw, 34px)`.

---

## 7. Accessibility Rules

- Maintain `>= 4.5:1` text contrast by using `vermilion-ink` (`#c9341c`) rather than `vermilion` (`#e5452b`) for text and primary button fills on light surfaces.
- Never convey status by color alone—pair Mint, Emerald, and Vermilion with icons, checkmarks, dots, or `JetBrains Mono` labels.
- Honor `prefers-reduced-motion: reduce` across all animations and telemetry pulses.

---

## 8. Iconography

- Architectural SVG stroke-draw icons (`1600ms` draw, `300ms` delay) aligned with `1px` hairline geometry.
- Contained in `6px` (`radius.default`) diagram badges, `3px`–`5px` status wells, `40px x 40px` `button-icon`, or split-box CTA arrow compartments.

---

## 9. Imagery

- Observed visuals are strictly vector/geometric: perspective room grid, SVG telemetry wires, central Tessel hub (`14px` radius / `20px` outer pulse ring), and parallax ghost panels (hidden on `<= 760px`).
- No raster photography or avatar treatments are defined in `.stitch/DESIGN.md`.

---

## 10. Page Patterns

- Outer Vermilion frame (`clamp(8px, 2.4vw, 34px)`) enclosing a Cream (`#f5f1e8`) `1120px` max-width canvas with `clamp(20px, 5vw, 64px)` gutters.
- Sections separated by `96px` (`space.section`), introduced by uppercase `JetBrains Mono` eyebrows and sentence-case `Inter` headings.
- Hero pairs `display-lg` typography with floating `card-elevated` Open Queue above the perspective room grid.

---

## 11. Component Usage Rules

- Use `button-primary` for primary CTAs (`Book a call`), `button-secondary` for dark secondary CTAs, and `button-tertiary` for compact inline queue actions (`Sign off`).
- Use `card-elevated` exclusively for primary floating queue surfaces; use `1px` `outline-variant` hairline borders without drop shadows for standard cards and accordion rows.
- Use `badge-success` / `badge-dot` / `badge-dot-alert` paired with `JetBrains Mono` labels for live telemetry.

---

## 12. Design Consistency Rules

- Preserve `0px` (`radius.none`) on structural containers, cards, and split-box buttons.
- Enforce dual-register typography (`Inter` `500`/`400` in sentence case; `JetBrains Mono` `500` uppercase with `tabular-nums`).
- Keep copy plain-spoken and outcome-oriented with middle-dot separators (`·`) for status telemetry.

---

## 13. Stitch Generation Rules

- Reference `projects/1090532476783671569` (`assets/canvas_node_node_7603610172362342845`) as the authoritative Tessel Desk design system.
- Anchor generated screens to Light Mode (`#f5f1e8` / `#fffdf8` / `#17140f` / `#c9341c`) unless Dark Mode (`#15120e` / `#1f1a15` / `#f3ede1` / `#ff6a4d`) is explicitly requested.
- Do not introduce unverified component styles (forms, tables, modals) without deriving their tokens from `color.*`, `font.*`, `space.*`, `border.*`, and `radius.*` above.

---

## 14. Source and Traceability

- **Derived Strictly From:** `.stitch/DESIGN.md` (Sections 1–21).
- **Upstream Stitch Project:** `projects/1090532476783671569` (*Agent Desk Design System*, `DESIGN_V2`).
- **Upstream Design System Instance:** `node_7603610172362342845` (`assets/canvas_node_node_7603610172362342845`, *Tessel Desk - Design System*).
