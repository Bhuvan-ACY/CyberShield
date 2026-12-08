# DESIGN.md — Stitch Project Visual Design Language

> **Authoritative Source:** Stitch Project `5430801479705139596` (`projects/5430801479705139596`)  
> **Project Title:** `Cyberpunk Webflow Design System`  
> **Design System Asset:** `assets/443959ccedca4d38b2db5099322fc997` (`Cyber Defense Core`, v1, `DARK`, `FIDELITY`)  
> **Scope Note:** Extracted strictly from Stitch MCP project metadata, design system tokens/guidelines, and all retrieved screens. No unobserved application screens, components, or tokens have been invented.

---

## 1. Project Overview & Source Inventory

### 1.1 Stitch Project Metadata

| Field | Observed Value |
|---|---|
| Project Resource Name | `projects/5430801479705139596` |
| Project ID | `5430801479705139596` |
| Project Title | `Cyberpunk Webflow Design System` |
| Project Type | `TEXT_TO_UI_PRO` |
| Target Device Type | `DESKTOP` |
| Color Mode | `DARK` |
| Color Variant | `FIDELITY` |
| Seed / Override Primary Color | `#00ff66` |
| Seed / Override Secondary Color | `#39ff14` |
| Seed / Override Neutral Color | `#0c100e` |
| Custom Color | `#00ff66` |
| Associated Design System Asset | `assets/443959ccedca4d38b2db5099322fc997` (`Cyber Defense Core`, `version: "1"`, `source: "harness"`) |

### 1.2 Complete Screen Inventory

| # | Screen Name | Screen ID | Screen Type | Device / Dimensions | Mime Type | Purpose & Available Data |
|---|---|---|---|---|---|---|
| 1 | `Extracted text from https://cordon.webflow.io/` | `3f966206483e49b7abd35de1dd04d902` | `DOCUMENT` | `0x0` (instance `600x600`) | `text/markdown` | Source content specification for the Cordon AI-powered security operations landing page (headline copy, 4 feature pillars, 3 capability tiers, workflow steps, telemetry hub copy, CTA, and footer links). |
| 2 | `Cordon - AI-Powered Security Operations` | `f99aee767bbf40728972deedf3b4a1c2` | `DESIGN` | `DESKTOP` (`2560x9116`; instance `1280x4556`) | `text/html`, `image/png` | Complete desktop landing page implementation in Tailwind CSS + Google Fonts (`Inter`, `JetBrains Mono`) + `Material Symbols Outlined`, containing the full visual token configuration, layout grids, surface hierarchy, cards, navigation, banners, and footer. |

---

## 2. Visual Philosophy & Aesthetic Direction

- **Core Theme (`Cyber Defense Core`):** High-contrast, dark-mode-first tactical cybersecurity interface combining terminal-inspired monospace precision (`JetBrains Mono`) with clean editorial body legibility (`Inter`).
- **Atmosphere & Polarity:** Deep obsidian-slate backgrounds (`#101412`, `#0b0f0d`, `#0c100e`) paired with phosphor-green / cyber-emerald interactive accents (`#00ff66`, `#edffe8`, `#2ff801`) and subtle sage-tinted borders (`#3b4b3a`, `#849581`).
- **Tactile Hierarchy:** Depth is conveyed primarily through stepped dark surface containers (`#0b0f0d` -> `#101412` -> `#181c1a` -> `#1c201e` -> `#19272D` -> `#272b29` -> `#323633`) and hairline borders (`border-outline-variant` / `#3b4b3a`), reserving glow/elevation shadows (`shadow-lg`, `shadow-primary-container/20`) for focal interactive triggers and central telemetry hubs.
- **Visual Assets Style:** Isometric and radial wireframe cyber-defense illustrations rendered in dark slate and phosphor-green accents inside bordered visual frames.

---

## 3. Color System & Semantic Palette

### 3.1 Seed & Brand Accent Colors

| Token / Role | Hex | Usage in Observed Project |
|---|---|---|
| `primary-container` / `overridePrimaryColor` / `customColor` | `#00ff66` | Primary CTA button fill (`Book a demo`), logo mark square, active card border hover (`hover:border-primary-container`), section accent icon tint, full-bleed CTA banner background, telemetry hub icon tint. |
| `primary` | `#edffe8` | High-luminance mint-white primary foreground accent (pill badge text, wireframe highlight tint, hover link text). |
| `on-primary` | `#003911` | Dark forest foreground paired with `primary`. |
| `on-primary-container` | `#007128` | Deep emerald foreground used on `primary-container` surfaces (e.g., CTA banner text, button text). |
| `primary-fixed` | `#6bff83` | Fixed bright phosphor green accent. |
| `on-primary-fixed` | `#002107` | Foreground on `primary-fixed`. |
| `primary-fixed-dim` / `surface-tint` | `#00e55b` | Dimmed primary green / surface tint. |
| `on-primary-fixed-variant` | `#00531b` | Secondary foreground on fixed primary surfaces. |
| `secondary` | `#d7ffc5` | Pale cyber-lime secondary accent. |
| `on-secondary` | `#053900` | Foreground on `secondary`. |
| `secondary-container` / `overrideSecondaryColor` (approx `#39ff14`) | `#2ff801` | Secondary neon-green container accent (seed `#39ff14` in theme metadata). |
| `on-secondary-container` | `#0f6d00` | Foreground on `secondary-container`. |
| `secondary-fixed` | `#79ff5b` | Fixed neon-lime accent. |
| `on-secondary-fixed` | `#022100` | Foreground on `secondary-fixed`. |
| `secondary-fixed-dim` | `#2ae500` | Dimmed fixed secondary green. |
| `on-secondary-fixed-variant` | `#095300` | Variant foreground on fixed secondary surfaces. |
| `accent-lime` | `#E0FF91` | Custom lime highlight token in HTML Tailwind config. |

### 3.2 Neutral, Surface & Text Hierarchy

| Token | Hex | Observed Role |
|---|---|---|
| `surface-container-lowest` | `#0b0f0d` | Deepest recessed surface (sticky footer background, nested dark inset frames). |
| `neutral` / `overrideNeutralColor` | `#0c100e` | Seed neutral base in Stitch theme metadata. |
| `background` / `surface` / `surface-dim` | `#101412` | Primary page canvas background, sticky header backdrop (`bg-surface/80`), dark CTA button fill on `primary-container` banner. |
| `surface-dark` | `#101820` | Deep navy-charcoal surface token defined in HTML Tailwind config. |
| `surface-container-low` | `#181c1a` | Low-elevation container surface (central telemetry hub container, icon inset wells). |
| `surface-container` | `#1c201e` | Default card container surface (`What is Cordon` cards, `Capabilities` cards, pill badge background, image frame background). |
| `surface-elevated` | `#19272D` | Elevated slate-teal surface token defined in HTML Tailwind config. |
| `surface-container-high` | `#272b29` | High-elevation container surface (hover/active stepped surface). |
| `surface-container-highest` / `surface-variant` | `#323633` | Highest container fill / variant surface. |
| `surface-bright` | `#363a38` | Brightest neutral surface step. |
| `on-background` / `on-surface` | `#e0e3df` | Primary off-white text on dark backgrounds and surfaces. |
| `text-primary` | `#FFFFFF` | Pure white high-emphasis heading/text token defined in HTML Tailwind config. |
| `on-surface-variant` | `#b9ccb5` | Muted sage-gray secondary body copy, nav links, and footer links. |
| `inverse-surface` | `#e0e3df` | Inverse light surface. |
| `inverse-on-surface` | `#2d312f` | Text on inverse surface. |
| `inverse-primary` | `#006e27` | Primary accent on inverse surface. |

### 3.3 Borders, Outlines, Tertiary & Semantic Error Tokens

| Token | Hex | Observed Role |
|---|---|---|
| `outline-variant` | `#3b4b3a` | Primary 1px hairline border for cards, pill badge, image frames, header divider, and footer top border. |
| `outline` | `#849581` | Higher-contrast muted sage border / divider token. |
| `tertiary` | `#fff9f4` | Warm off-white tertiary token. |
| `on-tertiary` | `#412d00` | Foreground on `tertiary`. |
| `tertiary-container` | `#ffd892` | Warm amber-gold container accent. |
| `on-tertiary-container` | `#795d23` | Foreground on `tertiary-container`. |
| `tertiary-fixed` | `#ffdea5` | Fixed warm amber token. |
| `on-tertiary-fixed` | `#271900` | Foreground on `tertiary-fixed`. |
| `tertiary-fixed-dim` | `#e7c17d` | Dimmed fixed amber token. |
| `on-tertiary-fixed-variant` | `#5c4209` | Variant foreground on fixed amber surfaces. |
| `error` | `#ffb4ab` | Error foreground / alert accent. |
| `on-error` | `#690005` | Text on `error`. |
| `error-container` | `#93000a` | Deep crimson error container fill. |
| `on-error-container` | `#ffdad6` | High-contrast text on `error-container`. |

---

## 4. Typography System

### 4.1 Font Families

- **Display / Headings / Labels (`font-mono`):** `'JetBrains Mono', monospace` — loaded via Google Fonts (`wght@400;500;600;700`).
- **Body / UI Copy (`font-sans`):** `'Inter', sans-serif` — loaded via Google Fonts (`wght@400;500;600;700`).
- **Iconography:** `'Material Symbols Outlined'` (`wght,FILL@100..700,0..1`).

### 4.2 Type Scale (from `theme.namedTypographies` & Screen HTML)

| Role Token | Font Family | Size | Weight | Line Height | Letter Spacing | Observed Usage |
|---|---|---|---|---|---|---|
| `headline-lg` | `JetBrains Mono` | `32px` | `700` | `40px` | `-0.02em` | Section titles & major display headings (scaled up to `text-4xl` / `text-5xl` / `text-6xl` in hero & banner on desktop). |
| `headline-md` | `JetBrains Mono` | `24px` | `600` | `32px` | `normal` | Subsection headings, telemetry hub title, capability group headers. |
| `headline-sm` | `JetBrains Mono` | `18px` | `600` | `24px` | `normal` | Card titles (`What is Cordon`, `Capabilities`, `How it works` step titles). |
| `body-lg` | `Inter` | `16px` | `400` | `24px` | `normal` | Hero lead paragraph, section subtitles, prominent descriptive copy. |
| `body-md` | `Inter` | `14px` | `400` | `20px` | `normal` | Card descriptions, navigation links, primary button labels, footer links. |
| `body-sm` | `Inter` | `12px` | `400` | `16px` | `normal` | Footer legal/copyright text and compact metadata captions. |
| `label-md` | `JetBrains Mono` | `12px` | `500` | `16px` | `0.05em` | Eyebrow badges, status tags, monospace action labels, uppercase section tags. |
| `label-sm` | `JetBrains Mono` | `10px` | `500` | `14px` | `0.05em` | Micro-labels, telemetry tags, compact technical annotations. |

---

## 5. Layout Architecture & Grid System

- **Target Viewport:** Desktop-first (`2560x9116` canvas / `1280x4556` viewport instance in Screen `f99aee767bbf40728972deedf3b4a1c2`).
- **Container Constraint:** `max-w-7xl mx-auto` (`1280px` max content width) with horizontal padding `px-gutter` (`1.5rem` / `24px`).
- **Grid Patterns Observed:**
  - **4-Column Feature Grid:** `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6` (`What is Cordon` 4-card row).
  - **3-Column Capability Grid:** `grid grid-cols-1 lg:grid-cols-3 gap-8` (`Detect`, `Investigate`, `Respond`).
  - **12-Column Asymmetric Split (`4 / 4 / 4`):** `grid grid-cols-1 lg:grid-cols-12 gap-8 items-center` with `lg:col-span-4` left steps, `lg:col-span-4` central visual graphic, and `lg:col-span-4` right steps (`How it works` section).
  - **Footer Multi-Column Grid:** `grid grid-cols-2 md:grid-cols-5 gap-8` (brand column + 4 link columns).
- **Vertical Rhythm:** Generous section padding (`py-16` to `py-24`) separating full-width bands across the vertical landing page flow.

---

## 6. Spacing & Sizing Scale

Defined directly in `theme.spacings` and screen Tailwind config:

| Token | Value | Pixel Equivalent | Observed Usage |
|---|---|---|---|
| `space-xs` | `0.25rem` | `4px` | Tight icon-to-text gaps, micro padding. |
| `space-sm` | `0.5rem` | `8px` | Inline badge/button icon gaps (`gap-2`), compact vertical stacking. |
| `space-md` | `1rem` | `16px` | Standard internal element gaps (`gap-4`), compact card spacing. |
| `space-lg` / `gutter` | `1.5rem` | `24px` | Grid gutters (`gap-6`), container horizontal padding (`px-gutter`), card padding (`p-6`). |
| `margin` | `2rem` | `32px` | Section column gaps (`gap-8`), larger container padding (`p-8`). |
| `space-xl` | `2.5rem` | `40px` | Major vertical block separation. |

---

## 7. Shape, Border Radius & Elevation

### 7.1 Border Radii (Screen HTML `f99aee767bbf40728972deedf3b4a1c2`)

| Token / Class | Value | Observed Usage |
|---|---|---|
| `rounded` (`DEFAULT`) | `0.25rem` (`4px`) | Primary CTA buttons, square icon containers (`w-10 h-10 rounded`), thumbnail preview frames. |
| `rounded-lg` | `0.5rem` (`8px`) | Feature cards (`What is Cordon`), capability cards (`Detect`, `Investigate`, `Respond`). |
| `rounded-xl` | `0.75rem` (`12px`) | Hero visual wireframe frame (`h-96 rounded-xl`), central `How it works` visual frame, shield/telemetry hub inner icon box. |
| `rounded-2xl` | `1rem` (`16px`) | Unified Telemetry Hub container (`Connected Signals` section). |
| `rounded-full` | `9999px` | Top hero eyebrow pill badge (`AI-powered security operations`). |

> **Important Cross-Source Note:** The `Cyber Defense Core` `designMd` prose describes `"Sharp (0px roundedness)"` as an editorial guideline, whereas the actual generated Stitch Screen HTML (`f99aee767bbf40728972deedf3b4a1c2`) configures `borderRadius: { DEFAULT: "0.25rem", lg: "0.5rem", xl: "0.75rem", full: "9999px" }` and applies `rounded`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, and `rounded-full`. See Section 17 & Section 21 for exact reconciliation guidance.

### 7.2 Borders & Elevation

- **Hairline Borders:** `border border-outline-variant` (`1px solid #3b4b3a`) is the default structural boundary on cards, badges, visual frames, and section dividers (`border-t border-outline-variant`, `border-b border-outline-variant`).
- **Glow & Shadow Tokens:** Generally flat surface-stepped hierarchy; `shadow-lg` is applied selectively to the final banner CTA button (`bg-surface text-on-surface shadow-lg`) and `shadow-lg shadow-primary-container/20` is applied to the Unified Telemetry Hub icon box.

---

## 8. Surface & Container Hierarchy

| Level | Token | Hex | Purpose |
|---|---|---|---|
| Level 0 (Recessed) | `surface-container-lowest` | `#0b0f0d` | Footer background, deepest inset regions. |
| Level 1 (Canvas) | `surface` / `background` | `#101412` | Root page background, sticky header backdrop (`bg-surface/80 backdrop-blur-md`). |
| Level 2 (Low) | `surface-container-low` | `#181c1a` | Telemetry hub outer panel, inset icon wells. |
| Level 3 (Base Card) | `surface-container` | `#1c201e` | Primary card surfaces, pill badges, media frames. |
| Level 4 (Elevated) | `surface-container-high` / `surface-elevated` | `#272b29` / `#19272D` | Elevated interactive states and secondary panel tokens. |
| Level 5 (Highest) | `surface-container-highest` | `#323633` | Highest neutral container step. |

---

## 9. Navigation & Chrome Architecture

- **Sticky Top Navigation Bar (`<header>`):**
  - Positioning: `sticky top-0 z-50 border-b border-outline-variant bg-surface/80 backdrop-blur-md`.
  - Inner container: `max-w-7xl mx-auto px-gutter h-16 flex items-center justify-between`.
  - Brand Mark: `w-4 h-4 bg-primary-container` square indicator paired with monospace brand wordmark (`CORDON`).
  - Desktop Nav Links: `hidden md:flex items-center gap-8 text-sm text-on-surface-variant` with `hover:text-on-surface transition-colors` (4 links: `Product`, `Capabilities`, `How it works`, `Company`).
  - Header Action: Primary CTA button (`Book a demo`, `bg-primary-container text-on-primary-container px-4 py-2 rounded text-sm font-medium`).
- **Footer (`<footer>`):**
  - Background & Border: `bg-surface-container-lowest border-t border-outline-variant`.
  - Multi-column link layout (`Product`, `Capabilities`, `Resources`, `Company`) plus bottom copyright & legal row in `text-xs text-on-surface-variant`.

---

## 10. Core UI Components (Observed Only)

Only components directly observed in Screen `f99aee767bbf40728972deedf3b4a1c2` are documented below:

### 10.1 Eyebrow Pill Badge
- **Observed Usage:** Hero header tag (`"AI-powered security operations"`).
- **Styling:** `inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-xs font-mono text-primary`.

### 10.2 Primary & Inverted CTA Buttons
- **Primary Neon Button:** `bg-primary-container text-on-primary-container font-medium px-6 py-3 rounded hover:opacity-90 transition-opacity` (or `px-4 py-2 text-sm` in header).
- **Inverted Dark Button (on `primary-container` Banner):** `bg-surface text-on-surface font-medium px-6 py-3 rounded shadow-lg hover:opacity-90 transition-opacity`.
- **Inline Text Action Link:** `inline-flex items-center gap-1 text-sm font-mono text-primary hover:underline` (used on capability cards).

### 10.3 Feature Cards (`What is Cordon` — 4-Column Grid)
- **Container:** `bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between hover:border-primary-container transition-colors group`.
- **Icon Well:** `w-10 h-10 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container mb-4 group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors`.
- **Typography:** `font-mono font-semibold text-lg text-on-surface mb-2` + `text-sm text-on-surface-variant mb-6`.
- **Embedded Visual Frame:** `aspect-video rounded bg-surface-container-lowest border border-outline-variant overflow-hidden` containing wireframe illustration.

### 10.4 Capability Cards (`Capabilities` — 3-Column Grid)
- **Container:** `bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col`.
- **Media Header:** Isometric wireframe preview inside `rounded bg-surface-container-lowest border border-outline-variant mb-6 overflow-hidden`.
- **Content:** Monospace heading (`Detect`, `Investigate`, `Respond`), `body-md` description in `text-on-surface-variant`, and monospace `hover:underline` link.

### 10.5 Step-List Items (`How it works` — 4-4-4 Grid)
- **Structure:** Stacked numbered/titled items in left and right `lg:col-span-4` columns flanking a central `lg:col-span-4` `rounded-xl border border-outline-variant bg-surface-container` layered wireframe graphic.

### 10.6 Unified Telemetry Hub Panel (`Connected Signals`)
- **Container:** `bg-surface-container-low border border-outline-variant rounded-2xl p-8 md:p-12`.
- **Focal Icon Box:** `w-16 h-16 rounded-xl bg-surface-container border border-outline-variant flex items-center justify-center text-primary-container shadow-lg shadow-primary-container/20`.

### 10.7 Full-Bleed Accent CTA Banner
- **Container:** `bg-primary-container text-on-primary-container py-16 md:py-20` with centered `headline-lg` heading, `body-lg` subcopy, and inverted dark CTA button (`bg-surface text-on-surface shadow-lg`).

---

## 11. Interactive States & Motion

Observed interactive state transitions in Screen `f99aee767bbf40728972deedf3b4a1c2`:
- **Navigation & Footer Links:** `transition-colors` from `text-on-surface-variant` (`#b9ccb5`) to `text-on-surface` (`#e0e3df`) on hover.
- **CTA Buttons:** `hover:opacity-90 transition-opacity`.
- **Feature Cards:** `hover:border-primary-container transition-colors` (`#3b4b3a` -> `#00ff66`), synchronized with child `.group-hover` icon well inversion (`bg-surface-container-low text-primary-container` -> `bg-primary-container text-on-primary-container`).
- **Inline Text Links:** `hover:underline`.
- **No Unobserved States:** Focus rings, disabled states, active pressed states, loading skeletons, and modal transitions were not defined in the retrieved Stitch HTML or design system manifest.

---

## 12. Iconography & Imagery Rules

- **Icon Library:** `Material Symbols Outlined` (`font-variation-settings` / variable axes `wght,FILL@100..700,0..1`).
- **Icon Containers:** Always housed in bounded dark wells (`bg-surface-container-low` or `bg-surface-container` with `border-outline-variant`) rather than floating unframed on the canvas, except inline inside buttons/links.
- **Illustration Style:** Technical dark-mode isometric and radial network wireframes using `#101412`/`#0b0f0d` backgrounds and `#00ff66`/`#edffe8` linework, framed inside `border-outline-variant` containers with `overflow-hidden`.

---

## 13. Responsive & Breakpoint Behavior

Derived strictly from Tailwind responsive prefixes observed in Screen `f99aee767bbf40728972deedf3b4a1c2`:
- **Mobile / Base (`< 640px` / `< sm`):** Single-column stacked grids (`grid-cols-1`), compact padding (`p-8`, `py-16`), desktop nav links hidden (`hidden md:flex`), footer 2-column grid (`grid-cols-2`).
- **`sm` (`>= 640px`):** Horizontal button/action row alignment (`sm:flex-row`).
- **`md` (`>= 768px`):** Header nav links visible (`md:flex`), 2-column feature grid (`md:grid-cols-2`), 5-column footer (`md:grid-cols-5`), expanded hub/banner padding (`md:p-12`, `md:py-20`).
- **`lg` (`>= 1024px`):** 4-column feature grid (`lg:grid-cols-4`), 3-column capability grid (`lg:grid-cols-3`), 12-column `4-4-4` workflow split (`lg:grid-cols-12` + `lg:col-span-4`).

---

## 14. Accessibility & Contrast Considerations

- **Dark Surface Polarity:** Primary text (`#e0e3df` and `#FFFFFF`) on `#101412` / `#1c201e` provides high luminance contrast for extended SOC/security reading.
- **Neon Accent Foreground Pairing:** `#00ff66` (`primary-container`) is never paired with white text; it uses dark `#007128` (`on-primary-container`) or `#101412` (`surface`) for legible dark-on-neon contrast.
- **Secondary Text:** `#b9ccb5` (`on-surface-variant`) is used for muted copy on `#101412` / `#1c201e`.
- **Gap Note:** Explicit `:focus-visible` outline styling and ARIA landmarks beyond semantic `<header>`, `<main>`, `<footer>`, `<nav>`, and `<section>` were not specified in the Stitch HTML and should be added during implementation.

---

## 15. Content & Microcopy Tone

- **Voice:** Authoritative, concise, operational, and engineering-centric (`"AI-powered security operations"`, `"Detect"`, `"Investigate"`, `"Respond"`, `"Book a demo"`).
- **Formatting:** Short uppercase/monospace eyebrow labels (`label-md` with `0.05em` tracking) paired with crisp `Inter` explanations (`body-md` / `body-lg`).

---

## 16. Screen-by-Screen & Section Mapping

| Source | Section / Artifact | Design Patterns Extracted |
|---|---|---|
| Screen `3f966206483e49b7abd35de1dd04d902` | Markdown Content Spec | Landing page narrative structure: Hero, 4 feature pillars, 3 capabilities (`Detect`, `Investigate`, `Respond`), `How it works` steps, `Connected Signals`, CTA banner, Footer. |
| Screen `f99aee767bbf40728972deedf3b4a1c2` | Sticky Header | `bg-surface/80 backdrop-blur-md`, `border-b border-outline-variant`, `h-16`, `max-w-7xl`, square `#00ff66` mark. |
| Screen `f99aee767bbf40728972deedf3b4a1c2` | Hero | Pill badge (`rounded-full`), `JetBrains Mono` display title, `Inter` lead copy, `#00ff66` CTA, `h-96 rounded-xl` radial wireframe. |
| Screen `f99aee767bbf40728972deedf3b4a1c2` | What is Cordon | `lg:grid-cols-4`, `surface-container` cards, `hover:border-primary-container`, `group-hover` icon inversion, `aspect-video` wireframe frame. |
| Screen `f99aee767bbf40728972deedf3b4a1c2` | Capabilities | `lg:grid-cols-3`, isometric card headers, monospace titles, `hover:underline` text links. |
| Screen `f99aee767bbf40728972deedf3b4a1c2` | How it works | `lg:grid-cols-12` (`4-4-4`), flanked central `rounded-xl` diagram. |
| Screen `f99aee767bbf40728972deedf3b4a1c2` | Connected Signals | `rounded-2xl bg-surface-container-low`, `shadow-lg shadow-primary-container/20` hub icon. |
| Screen `f99aee767bbf40728972deedf3b4a1c2` | CTA Banner & Footer | Full-bleed `#00ff66` banner with `#101412` CTA; `#0b0f0d` 5-column footer. |

---

## 17. Cross-Source Consistency & Discrepancy Log

1. **Corner Radius Discrepancy (Documented Exception):**
   - `assets/443959ccedca4d38b2db5099322fc997` (`Cyber Defense Core` `designMd` text) states: *"Sharp (0px roundedness)"*.
   - Screen `f99aee767bbf40728972deedf3b4a1c2` Tailwind config & markup actually use `0.25rem` (`rounded`), `0.5rem` (`rounded-lg`), `0.75rem` (`rounded-xl`), `1rem` (`rounded-2xl`), and `9999px` (`rounded-full`).
   - **Resolution Rule:** Record both faithfully; treat Screen HTML radii (`0.25rem`–`1rem` + `9999px` pills) as the implemented visual token set while noting `0px` as an unapplied guideline in `designMd`.
2. **Extra Utility Color Tokens in Screen HTML:**
   - Screen HTML Tailwind config defines 4 extra tokens (`surface-dark: #101820`, `surface-elevated: #19272D`, `accent-lime: #E0FF91`, `text-primary: #FFFFFF`) not present in `theme.namedColors`. Both sets are preserved with explicit provenance.
3. **Secondary Seed vs. Token Value:**
   - Project seed metadata lists `overrideSecondaryColor: "#39ff14"` while `namedColors` resolves `secondary-container` to `#2ff801`.

---

## 18. Design Tokens Summary (Reference Table)

- **Canvas / Surfaces:** `#0b0f0d` (`lowest`), `#0c100e` (`neutral` seed), `#101412` (`surface` / `background`), `#101820` (`surface-dark`), `#181c1a` (`low`), `#1c201e` (`container`), `#19272D` (`surface-elevated`), `#272b29` (`high`), `#323633` (`highest`), `#363a38` (`bright`).
- **Accents:** `#00ff66` (`primary-container`), `#edffe8` (`primary`), `#007128` (`on-primary-container`), `#2ff801` (`secondary-container`), `#d7ffc5` (`secondary`), `#E0FF91` (`accent-lime`), `#ffd892` (`tertiary-container`), `#ffb4ab` (`error`), `#93000a` (`error-container`).
- **Text & Borders:** `#FFFFFF` (`text-primary`), `#e0e3df` (`on-surface`), `#b9ccb5` (`on-surface-variant`), `#849581` (`outline`), `#3b4b3a` (`outline-variant`).
- **Typography:** `JetBrains Mono` (`headline-lg` 32/40, `headline-md` 24/32, `headline-sm` 18/24, `label-md` 12/16, `label-sm` 10/14) + `Inter` (`body-lg` 16/24, `body-md` 14/20, `body-sm` 12/16).
- **Spacing:** `4px`, `8px`, `16px`, `24px` (`gutter`), `32px` (`margin`), `40px`.
- **Radii:** `0.25rem` (`4px`), `0.5rem` (`8px`), `0.75rem` (`12px`), `1rem` (`16px`), `9999px` (`full`).

---

## 19. Implementation Guardrails (For Future UI Work)

- Do **not** mix pure `#000000` or light-mode white surfaces into the dark tactical canvas; preserve the `#0b0f0d` -> `#101412` -> `#1c201e` surface ladder.
- Do **not** use white (`#FFFFFF` / `#e0e3df`) text on `#00ff66` (`primary-container`) buttons or banners; always pair with `#007128` (`on-primary-container`) or `#101412` (`surface`).
- Preserve `JetBrains Mono` for headings, badges, and technical action links, and `Inter` for multi-line body prose.
- Keep borders crisp at `1px` (`#3b4b3a` default, `#00ff66` on interactive card hover) and restrict box shadows to focal CTAs and telemetry hub icons.

---

## 20. Open Gaps & Unobserved Patterns

Because Stitch Project `5430801479705139596` contains only a markdown content spec (`3f966206483e49b7abd35de1dd04d902`) and one desktop landing page (`f99aee767bbf40728972deedf3b4a1c2`), the following UI patterns are **not present** in the Stitch source and must not be claimed as observed:
- Form inputs, textareas, selects, checkboxes, radio buttons, and validation error states
- Data tables, pagination, filters, and search bars
- Modals, drawers, toasts, tooltips, and dropdown menus
- Focus-visible keyboard rings and disabled button states
- Dedicated tablet/mobile Stitch screen frames beyond the responsive Tailwind classes in `f99aee767bbf40728972deedf3b4a1c2`

---

## 21. Validation Checklist & Traceability

- [x] Verified Project ID `5430801479705139596` via `get_project`.
- [x] Enumerated and inspected all 2 screens (`3f966206483e49b7abd35de1dd04d902`, `f99aee767bbf40728972deedf3b4a1c2`) via `list_screens`, `get_screen`, and `download_file`.
- [x] Retrieved full design system asset `assets/443959ccedca4d38b2db5099322fc997` via `list_design_systems`.
- [x] Documented all exact color hex codes, typography scales, spacing tokens, radii, layout grids, and components without inventing unobserved values.
- [x] Explicitly logged the `0px` (`designMd`) vs. `0.25rem–1rem` (Screen HTML) radius discrepancy.
