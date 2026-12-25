# Project Design Language

**Source Project:** `projects/1090532476783671569` — *Agent Desk Design System* (`DESIGN_V2`)
**Design System Asset:** `assets/canvas_node_node_7603610172362342845` — *Tessel Desk - Design System* (`version: 1`, `source: "harness"`)

---

## 1. Design System Overview

**Tessel Desk** is an editorial-engineering design system built for high-craft product landing pages, live work queues, and technical service studios. It pairs the tactile warmth of cream paper (`#f5f1e8`) and ivory cards (`#fffdf8`) with the precision of `1px` architectural hairlines, tabular monospace telemetry, and a signature thick vermilion (`#e5452b`) outer viewport frame.

- **Visual Identity & Style:** Editorial-engineering minimalism combined with corporate/modern technical clarity.
- **Atmosphere:** Calm, methodical, structured, and high-craft—evoking drafted engineering stationery and live operational telemetry.
- **Hierarchy & Density:** Generous breathing room between sections (`56px` to `130px`, `section: 96px`) paired with crisp, compact `4px`/`8px` internal component spacing and scannable monospace metadata.
- **Consistency:** Light mode is the primary experience, complemented by a deliberate warm-espresso dark mode (`#15120e` ground, `#f3ede1` ink).
- **Intended User Experience:** Direct, plain-spoken, and transparent—using purposeful, damped architectural motion to demonstrate live system state rather than decorate static layouts.

---

## 2. Design Principles

1. **Structural Clarity Over Decoration:** Rely on low-contrast `1px` hairline borders and tonal paper layering rather than heavy drop shadows or ornamental effects.
2. **Dual-Register Typography:** Pair expressive medium-weight `Inter` display and body copy with uppercase `JetBrains Mono` eyebrows, navigation links, tags, and `tabular-nums` telemetry.
3. **Purposeful, Damped Motion:** Motion demonstrates live system state (queue transitions, stroke-draw diagrams, scroll-linked inking) using exponential damping and `cubic-bezier(0.22, 0.8, 0.24, 1)`—and honors `prefers-reduced-motion: reduce`.
4. **Redundant Status Encoding:** Never rely on color alone for live status or telemetry; pair Mint (`#c4ecd6` / `#1e5c3e`), Emerald (`#2a9a63`), and Vermilion (`#e5452b`) with icons, checkmarks, dots, or monospace labels.
5. **Accessible Contrast & Restraint:** Use Vermilion (`#e5452b`) for frames, active wires, and indicators, and Vermilion Ink (`#c9341c`) for accessible text and button fills (`>= 4.5:1` contrast) on light paper surfaces.
6. **Candid, Plain-Spoken Copy:** Use sentence case for headlines, body copy, and FAQ items; reserve uppercase monospace for eyebrows, nav items, queue tags, and CTA labels; name concrete next actions (`Book a call`, `Sign off`).

---

## 3. Visual Identity

- **Overall Visual Character:** Crisp, architectural, paper-and-ink engineering aesthetic framed by a signature vermilion border.
- **Brand Expression:**
  - Signature thick outer vermilion frame (`clamp(8px, 2.4vw, 34px)`) that narrows gracefully on smaller viewports.
  - Split-box CTA buttons (`38px` height) with `0px` sharp corners and right-hand arrow compartments.
  - Central Tessel hub featuring `14px` radius (`20px` outer pulse ring) and vermilion active telemetry wires.
- **Surface Treatment:** Warm Cream (`#f5f1e8`) page canvas with elevated Ivory (`#fffdf8`) cards and low-emphasis `#f4f0e7` (`surface-container-low`) containers.
- **Visual Contrast:** High-contrast Espresso (`#17140f`) primary ink against Cream/Ivory paper; muted taupe (`#6d665a`) for secondary copy; subtle warm hairlines (`#dcd6ca`).
- **Shape Language:** Predominantly sharp `0px` architectural corners for structural containers, cards, and primary buttons, contrasted with subtle `3px`–`6px` radii for internal chips/icon wells, `14px`/`20px` for the central hub, and `9999px` for status dots.

---

## 4. Color System

### Named Brand & Accent Palette

| Name | Token | Value | Role | Usage | Observed On |
|---|---|---|---|---|---|
| Vermilion | `vermilion` | `#e5452b` | Brand Frame & Active Accent | Outer viewport frame, active telemetry wires, hover border/glow, alert status dot | `theme.designMd`, `tokens.colors`, Badge, Card |
| Vermilion Ink | `vermilion-ink` | `#c9341c` | Accessible Brand Ink / Primary Fill | Primary CTA button fill, accessible red display accents (`>= 4.5:1` on light surfaces) | `theme.designMd`, `tokens.colors`, Button |
| Mint | `mint` | `#c4ecd6` | Secondary Container / Live Status | Success/live badge background, status indicator surface | `theme.designMd`, `tokens.colors`, Badge |
| Mint Ink | `mint-ink` | `#1e5c3e` | Secondary Ink | Text and icon color on Mint surfaces; secondary brand ink | `theme.designMd`, `tokens.colors`, Badge |
| Emerald | `emerald` | `#2a9a63` | Live Telemetry / Shipped Indicator | Live availability dot, shipped work indicator | `theme.designMd`, `tokens.colors`, Badge |
| Peach | `peach` | `#ffd2b5` | Tertiary / Warm Highlight | Ambient highlight in stat cards (`card-action`) and closing CTAs | `theme.designMd`, `tokens.colors`, Card |
| Espresso | `espresso` | `#17140f` | Primary Ink / Dark Surface Anchor | Primary light-mode typography, dark secondary split-box button fill | `theme.designMd`, `tokens.colors`, Typography, Button |

### Light Mode Tokens (Primary Mode)

- **Primary:**
  - `primary`: `#c9341c` — Primary button fills, red display accents
  - `on-primary`: `#ffffff` — Text and icons on `primary`
  - `primary-container`: `#ffdad3` — Tinted primary container surface
  - `on-primary-container`: `#3f0300` — Text/icons on `primary-container`
- **Secondary:**
  - `secondary`: `#1e5c3e` — Secondary accent ink
  - `on-secondary`: `#ffffff` — Text/icons on `secondary`
  - `secondary-container`: `#c4ecd6` — Mint status/badge container
  - `on-secondary-container`: `#1e5c3e` — Ink on `secondary-container`
- **Tertiary:**
  - `tertiary`: `#ffd2b5` — Peach highlight surface (stat cards, closing CTA ambient)
  - `on-tertiary`: `#17140f` — Espresso ink on `tertiary`
- **Surfaces & Backgrounds:**
  - `surface`: `#f5f1e8` — Cream page ground
  - `surface-container`: `#fffdf8` — Ivory card surface
  - `surface-container-low`: `#f4f0e7` — Subtle recessed surface
  - `surface-container-high`: `#fffdf8` — Elevated Ivory card surface
- **Typography & Borders:**
  - `on-surface`: `#17140f` — Primary Espresso text
  - `on-surface-variant`: `#6d665a` — Secondary / muted body & metadata text
  - `outline`: `#a39b8c` — Higher-contrast structural outline
  - `outline-variant`: `#dcd6ca` — `1px` architectural hairline borders & dividers
- **Semantic:**
  - `error`: `#ba1a1a` — Error state ink/border
  - `on-error`: `#ffffff` — Text on `error`

### Dark Mode Tokens (Warm-Espresso Mode)

- **Primary:**
  - `primary`: `#ff6a4d`
  - `on-primary`: `#17140f`
  - `primary-container`: `#8f1000`
  - `on-primary-container`: `#ffdad3`
- **Secondary:**
  - `secondary`: `#4cc38a`
  - `on-secondary`: `#15120e`
  - `secondary-container`: `#1c3a2b`
  - `on-secondary-container`: `#b8ecd0`
- **Tertiary:**
  - `tertiary`: `#5a2a1a`
  - `on-tertiary`: `#f3ede1`
- **Surfaces & Backgrounds:**
  - `surface`: `#15120e`
  - `surface-container`: `#1f1a15`
  - `surface-container-low`: `#1a1612`
  - `surface-container-high`: `#29231c`
- **Typography & Borders:**
  - `on-surface`: `#f3ede1`
  - `on-surface-variant`: `#b0a797`
  - `outline`: `#7a7265`
  - `outline-variant`: `#363028`
- **Semantic:**
  - `error`: `#ffb4ab`
  - `on-error`: `#410002`

---

## 5. Typography System

Two font families power the entire hierarchy: **Inter** (display, headlines, titles, body) and **JetBrains Mono** (eyebrows, navigation, buttons, tags, `tabular-nums` counters).

| Level | Font Family | Size | Weight | Line Height | Letter Spacing | Usage |
|---|---|---|---|---|---|---|
| `display-lg` | `Inter` | `84px` | `500` | `89px` | `-3.36px` | Hero display headlines (desktop) |
| `display-lg-mobile` | `Inter` | `32px` | `500` | `35px` | `-1.28px` | Hero display headlines (mobile) |
| `display-md` | `Inter` | `52px` | `500` | `57px` | `-1.56px` | Large editorial statement / stat highlights (desktop) |
| `display-md-mobile` | `Inter` | `30px` | `500` | `34px` | `-0.9px` | Large editorial statement / stat highlights (mobile) |
| `headline-lg` | `Inter` | `44px` | `500` | `52px` | `-1.32px` | Major section headlines (desktop) |
| `headline-lg-mobile` | `Inter` | `26px` | `500` | `31px` | `-0.78px` | Major section headlines (mobile) |
| `headline-md` | `Inter` | `40px` | `500` | `44px` | `-1.2px` | Secondary section headlines (desktop) |
| `headline-md-mobile` | `Inter` | `26px` | `500` | `30px` | `-0.78px` | Secondary section headlines (mobile) |
| `headline-sm` | `Inter` | `30px` | `500` | `35px` | `-0.75px` | Sub-section & closing headlines |
| `title-lg` | `Inter` | `20px` | `500` | `26px` | `-0.2px` | Card titles, FAQ headings |
| `title-md` | `Inter` | `15px` | `500` | `20px` | `-0.15px` | Queue row titles, accordion questions, diagram node labels |
| `title-sm` | `Inter` | `13.5px` | `500` | `18px` | `-0.13px` | Compact card subtitles, micro-headings |
| `body-lg` | `Inter` | `16px` | `400` | `26px` | `0px` | Lead paragraphs, editorial intro copy |
| `body-md` | `Inter` | `14px` | `400` | `22px` | `0px` | Standard body copy, accordion answers |
| `body-sm` | `Inter` | `13px` | `400` | `20px` | `0px` | Secondary descriptions, status subtitles, footer links |
| `mono-lg` | `JetBrains Mono` | `11px` | `500` | `16px` | `1.54px` | Uppercase section eyebrows, primary CTA button labels, nav links |
| `mono-md` | `JetBrains Mono` | `10px` | `500` | `14px` | `1.4px` | Queue status tags, step index prefixes (`01 / Read`), inline chips |
| `mono-sm` | `JetBrains Mono` | `9.5px` | `500` | `13px` | `1.33px` | Micro telemetry labels, tabular counters, compact badges |

### Text Formatting Rules
- **Sentence case** for all headlines, body copy, FAQ items, and status subtitles.
- **Uppercase** with wide positive tracking (`1.33px`–`1.54px`, `~0.14em`) for `JetBrains Mono` labels, eyebrows, navigation links, queue tags, and CTA buttons.
- **Tabular numerals (`tabular-nums`)** for counters, percentages (`71%`), durations (`4 min`), and numbered prefixes (`01`).

---

## 6. Spacing System

- **Base Scale:** Tight `4px` / `8px` base unit for internal component rhythm, expanding to `56px`–`130px` for editorial section separation.

| Token | Value | Usage |
|---|---|---|
| `xs` | `4px` | Micro icon-to-text gaps, tight badge padding |
| `sm` | `8px` | Small element gaps, compact vertical stacking |
| `md` | `16px` | Standard component internal spacing, list row gaps |
| `lg` | `24px` | Card padding, `page-margin` base |
| `xl` | `32px` | Container/column gaps, expanded card padding |
| `2xl` | `48px` | Sub-section vertical spacing |
| `3xl` | `64px` | Major layout group spacing |
| `section` | `96px` | Standard vertical rhythm between page sections (observed range `56px`–`130px`) |
| `page-margin` | `24px` | Minimum page margin token |

- **Viewport Frame & Gutters:**
  - Outer vermilion frame thickness: `clamp(8px, 2.4vw, 34px)`
  - Fluid horizontal gutters inside frame: `clamp(20px, 5vw, 64px)`

---

## 7. Border Radius System

Shape language is architectural and sharp (`0px`) at the structural level, with small radii reserved for internal indicators and the central hub.

| Token | Value | Usage |
|---|---|---|
| `none` | `0px` | Primary containers, split-box CTA buttons, flow diagram panels, stat cards, accordion containers |
| `xs` | `3px` | Inline action chips (`Sign off`), small internal tags |
| `sm` | `5px` | Status icon wells, compact interactive chips |
| `DEFAULT` | `6px` | Diagram icon badges, small nested elements |
| `md` | `12px` | Medium rounded accents (defined in `rounded` scale) |
| `lg` | `14px` | Central Tessel hub container |
| `xl` | `20px` | Central Tessel hub outer pulse ring |
| `full` | `9999px` | Circular status dots (`badge-dot`, `badge-dot-alert`) |

---

## 8. Border System

- **Primary Structural Hairline:** `1px solid` using `outline-variant` (`#dcd6ca` in light mode, `#363028` in dark mode) for card outlines, process column vertical dividers, accordion row dividers, and scrolled sticky navigation bottom border.
- **Secondary / Structural Outline:** `1px solid` using `outline` (`#a39b8c` in light mode, `#7a7265` in dark mode) where stronger boundary definition is required.
- **Interactive Hover / Active Border:** `1px solid #e5452b` (Vermilion) on hovered interactive diagram nodes (`card-interactive-2`).
- **Outer Viewport Frame:** Thick solid Vermilion (`#e5452b`) frame (`clamp(8px, 2.4vw, 34px)`) surrounding the cream paper canvas.

---

## 9. Elevation and Shadow System

Tessel Desk relies on **Low-Contrast Outlines** and **Tonal Layers** rather than heavy drop shadows. Only three specific elevation shadows exist:

| Elevation Level | Shadow Value | Usage |
|---|---|---|
| **Level 0 (Default / Hairline)** | `none` (`1px` `outline-variant` border) | Structural panels, process columns, accordion rows, stat cards sitting on `#f5f1e8` or `#fffdf8` |
| **Elevated Queue Card** | `0 30px 60px -30px rgba(60, 30, 10, 0.28)` | Hero live work queue (`card-elevated`) floating above the perspective room grid |
| **Sticky Navigation (Scrolled)** | `0 18px 30px -26px rgba(60, 30, 10, 0.4)` | Top navigation bar once scrolled past the top, paired with a bottom hairline |
| **Interactive Hover Glow** | `0 10px 24px -14px rgba(229, 69, 43, 0.55)` | Hovered interactive diagram nodes (`card-interactive-2`), paired with `#e5452b` border |

---

## 10. Layout System

- **Maximum Content Width:** `1120px` centered **Fixed-Max-Width Grid** inside the vermilion outer frame (`clamp(8px, 2.4vw, 34px)`).
- **Horizontal Gutters:** Fluid `clamp(20px, 5vw, 64px)`.
- **Observed Section Compositions:**
  - **Sticky Header / Navigation:** Horizontal bar gaining a bottom hairline and `0 18px 30px -26px rgba(60, 30, 10, 0.4)` shadow on scroll.
  - **Process Steps Grid:** 4-column horizontal grid separated by `1px` vertical hairline dividers.
  - **Flow Diagram Section:** 3-column layout (`inputs` -> `central Tessel hub` -> `outputs`) connected by telemetry wires.
  - **FAQ Split:** 2-column asymmetric split (`0.8fr / 1.2fr`) pairing editorial intro/heading with an accordion group.
  - **Footer:** 5-column layout on desktop.

---

## 11. Responsive System

Three explicit breakpoints are defined in `theme.designMd`:

| Breakpoint | Range | Layout & Component Behavior |
|---|---|---|
| **Desktop** | `>= 981px` | Full horizontal nav; 4-column process steps with vertical hairline dividers; 3-column flow diagram (inputs -> hub -> outputs); 2-column FAQ split (`0.8fr / 1.2fr`); 5-column footer; full desktop `display-lg` (`84px`), `display-md` (`52px`), `headline-lg` (`44px`), `headline-md` (`40px`) scale. |
| **Tablet** | `761px – 980px` | Navigation links collapse into a mobile drawer; process steps reflow into a `2x2` grid; footer adjusts to 3 columns. |
| **Mobile** | `<= 760px` | Flow diagram stacks vertically with vertical S-curve connectors; parallax ghost panels hide; process steps and stat grids stack to single columns; mobile typography tokens activate (`display-lg-mobile` `32px`, `display-md-mobile` `30px`, `headline-lg-mobile` `26px`, `headline-md-mobile` `26px`); outer vermilion frame narrows via `clamp(8px, 2.4vw, 34px)`. |

---

## 12. Component System

Only components documented in `manifestJson` and `theme.designMd` are included below.

### 1. Button (`@components/button.html`)

- **Purpose:** Trigger primary/secondary/inline actions and icon-only controls with crisp architectural geometry.
- **Variants:**
  - `button-primary`: Split-box CTA (`38px` height, `0px` radius, `primary` `#c9341c` fill, `#ffffff` uppercase `JetBrains Mono` label, right-side arrow compartment).
  - `button-secondary`: Dark split-box CTA (`espresso` `#17140f` fill, light ink, `0px` radius).
  - `button-primary-disabled`: Muted/disabled split-box primary CTA.
  - `button-tertiary`: Inline action chip (`Sign off`, `20px` height, `3px`–`5px` radius, `JetBrains Mono` `mono-md`).
  - `button-icon`: Square `40px x 40px` icon button.
  - `button-with-icon`: `38px` height button combining icon and uppercase mono label.
- **States & Interaction:** Default, hover (arrow nudge via `state-change` `180ms` `cubic-bezier(0.22, 0.8, 0.24, 1)`), and disabled (`button-primary-disabled`).

### 2. Card (`@components/card.html`)

- **Purpose:** Present live work queues, key metrics, and interactive system diagram nodes on Ivory (`#fffdf8`) or Peach (`#ffd2b5`) surfaces.
- **Variants:**
  - `card-elevated` (Open Queue): Ivory `#fffdf8` surface, `0px` radius, `1px` `outline-variant` hairline, floating shadow `0 30px 60px -30px rgba(60, 30, 10, 0.28)`.
  - `card-action` (Stat / Highlight): `0px` radius card using Peach (`#ffd2b5`) warm ambient highlight and `tabular-nums` metric display (e.g., `71%`).
  - `card-interactive`: Interactive content card with hairline border and `180ms` state transitions.
  - `card-interactive-2` (Diagram Node): `0px` outer panel with `6px` internal icon badge; elevates on hover with `1px` `#e5452b` border and `0 10px 24px -14px rgba(229, 69, 43, 0.55)` glow.

### 3. Badge (`@components/badge.html`)

- **Purpose:** Communicate live status, numeric telemetry, and alerts with redundant visual encoding.
- **Variants:**
  - `badge-numeric`: Tabular monospace numeric counter/prefix (`01 / Read`).
  - `badge-status`: Status pill/tag pairing `JetBrains Mono` label with status color.
  - `badge-success`: Mint (`#c4ecd6`) surface with Mint Ink (`#1e5c3e`) text/icon.
  - `badge-dot`: Circular (`9999px`) Emerald (`#2a9a63`) live availability dot.
  - `badge-dot-alert`: Circular (`9999px`) Vermilion (`#e5452b`) alert dot.

### 4. Accordion (`@components/accordion.html`)

- **Purpose:** Expandable FAQ and structured disclosure rows.
- **Variants:** `accordion-single`, `accordion-group`.
- **Structure & Appearance:** Flush on `#f5f1e8` / `#fffdf8` with `1px` `outline-variant` dividers, `title-md` (`15px` Inter) question, `body-md` (`14px` Inter) answer, `0px` corners.
- **Motion:** `accordion-expand` (`550ms`, `0ms` delay, `cubic-bezier(0.22, 0.8, 0.24, 1)`).

### 5. Typography (`@components/typography.html`)

- **Purpose:** Canonical typographic specimen patterns (`typography-display`, `typography-body`, `typography-label`) pairing `Inter` (`500`/`400`) and `JetBrains Mono` (`500` uppercase).

---

## 13. Interaction States

- **Timing & Easing:** Standard state transitions use `180ms` (`state-change`) with `cubic-bezier(0.22, 0.8, 0.24, 1)`.
- **Hover:**
  - Split-box primary/secondary buttons trigger an arrow nudge.
  - Interactive diagram nodes (`card-interactive-2`) switch border to `#e5452b` and apply `0 10px 24px -14px rgba(229, 69, 43, 0.55)`.
- **Disabled:** Explicitly modeled on `button-primary-disabled`.
- **Scroll / Active Telemetry:** Word-by-word statement inking, process rail fill, pointer parallax, closing glow, SVG stroke-draw (`1600ms`, `300ms` delay), surface enter (`900ms`), surface exit (`450ms`, `cubic-bezier(0.3, 0, 1, 1)`), and accordion expand (`550ms`).
- **Reduced Motion:** `prefers-reduced-motion: reduce` skips preloader, halts continuous pulses/loops, and reveals scroll-triggered states immediately.

---

## 14. Iconography

- **Style:** Architectural SVG stroke-draw icons paired with `1px` hairline geometry and `6px` rounded diagram icon badges / `3px`–`5px` status icon wells.
- **Usage:** Embedded in split-box button arrow compartments (`button-primary`, `button-secondary`), `button-icon` (`40px x 40px`), `button-with-icon` (`38px`), diagram nodes, and status indicators (always paired with text/labels rather than color alone).

---

## 15. Imagery

- **Observed Visuals:** Perspective room grid behind the elevated hero queue card (`card-elevated`), SVG flow diagram telemetry wires and central Tessel hub (`14px` radius with `20px` outer pulse ring), and parallax ghost panels (hidden on mobile `<= 760px`).
- **Not Observed:** No photographic imagery, user avatars, or raster illustration treatments are defined in the Stitch design system asset.

---

## 16. Accessibility

- **Color Contrast:** Vermilion Ink (`#c9341c`) is specifically paired with `#ffffff` (`on-primary`) and light paper surfaces to ensure `>= 4.5:1` contrast, while bright Vermilion (`#e5452b`) is reserved for decorative frames, active wires, and borders.
- **Redundant Status Cues:** Status indicators never rely on color alone—Mint/Emerald/Vermilion states are paired with icons, ticks, dots, or `JetBrains Mono` labels.
- **Reduced Motion:** Full `prefers-reduced-motion: reduce` support disables continuous loops/pulses and immediately reveals scroll states.
- **Readability:** `body-lg` (`16px`/`26px`), `body-md` (`14px`/`22px`), and `body-sm` (`13px`/`20px`) maintain comfortable ~`1.5x`–`1.625x` line-height ratios on high-contrast `#17140f` / `#f5f1e8` (light) and `#f3ede1` / `#15120e` (dark).

---

## 17. Page Composition Rules

- **Outer Frame:** Wrap the page canvas in the Vermilion (`#e5452b`) outer frame (`clamp(8px, 2.4vw, 34px)`).
- **Centered Container:** Constrain content to `1120px` max-width with `clamp(20px, 5vw, 64px)` gutters.
- **Section Rhythm:** Separate major sections by `96px` (`section` token; observed range `56px`–`130px`).
- **Section Eyebrows:** Introduce sections with uppercase `JetBrains Mono` (`mono-lg` / `mono-md`) eyebrows above sentence-case `Inter` headlines.
- **Responsive Reflow:** Collapse 4-column grids to 2x2 on tablet (`761px–980px`) and 1-column on mobile (`<= 760px`); switch horizontal flow diagrams to vertical S-curve connectors on mobile.

---

## 18. Design Do's

- **Do** use Cream (`#f5f1e8`) for the page ground and Ivory (`#fffdf8`) for elevated cards separated by `1px` `outline-variant` (`#dcd6ca`) hairlines.
- **Do** use Vermilion Ink (`#c9341c`) for accessible primary button fills and red text accents on light surfaces.
- **Do** pair `Inter` (`500` medium headlines with negative tracking, `400` regular body) with `JetBrains Mono` (`500` uppercase labels with `1.33px`–`1.54px` tracking and `tabular-nums`).
- **Do** keep structural containers, cards, and split-box CTAs at `0px` border radius.
- **Do** honor `prefers-reduced-motion: reduce` for all animations and telemetry pulses.

---

## 19. Design Don'ts

- **Don't** use `#e5452b` (Vermilion) for small body text on Cream/Ivory where contrast falls below `4.5:1`—use `#c9341c` (`vermilion-ink`).
- **Don't** apply heavy drop shadows to standard cards, process columns, or accordion rows—reserve shadows strictly for the hero queue card, scrolled sticky nav, and diagram node hover glow.
- **Don't** round primary containers or split-box CTA buttons—reserve radii (`3px`–`6px`, `14px`–`20px`, `9999px`) for internal chips, icon wells, the central hub, and status dots.
- **Don't** rely on color alone to convey live status or completion.
- **Don't** use marketing buzzwords or Title Case on body/FAQ copy—keep voice plain-spoken and sentence case.

---

## 20. Stitch Screen References

`StitchMCP:list_screens` for Project `1090532476783671569` returned `{}` (0 standalone screen entities). Instead, this `DESIGN_V2` project exposes a single `DESIGN_SYSTEM_INSTANCE` canvas node and design system asset:

- **Screen / Instance Name:** `Tessel Desk - Design System`
- **Instance ID:** `node_7603610172362342845` (`type: "DESIGN_SYSTEM_INSTANCE"`, `width: 960`, `height: 1440`, `x: -1060`)
- **Design System Asset:** `assets/canvas_node_node_7603610172362342845` (`displayName: "Tessel Desk - Design System"`, `version: 1`, `source: "harness"`)
- **Purpose:** Canonical design language specification (`theme.designMd`), token registry (`tokens`), and component HTML sticker sheets (`manifestJson.components`: Accordion, Badge, Button, Card, Typography).
- **Important Design Contributions:** All color tokens (named, light, dark), full responsive typography scale (`Inter` + `JetBrains Mono`), spacing scale, radius scale, elevation/shadow rules, motion curves, layout breakpoints, voice/content rules, and 5 canonical component families.

---

## 21. Design Extraction Notes

- **Directly Observed:** All data in Sections 1–20 was extracted directly from `StitchMCP:get_project` (`projects/1090532476783671569`) and `StitchMCP:list_design_systems` (`assets/canvas_node_node_7603610172362342845`), including `theme.designMd`, `tokens`, and `manifestJson`.
- **Project Structure Note:** Because `1090532476783671569` is a `DESIGN_V2` design-system project with `list_screens` returning empty (`{}`), layout compositions (4-col process steps, 3-col flow diagram, 2-col FAQ split, 5-col footer, sticky nav, perspective room grid) are documented from `theme.designMd` rather than separate screen HTML dumps.
- **Not Observable / Omitted:** Form inputs (`input`, `textarea`, `select`, `checkbox`, `radio`, `toggle`), data tables, modal/dialog overlays, toast/alert banners, z-index scale, and photographic/avatar imagery are not present in `manifestJson` or `theme.designMd` and therefore were not invented.
