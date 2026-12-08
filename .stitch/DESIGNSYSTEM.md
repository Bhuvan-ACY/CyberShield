# DESIGNSYSTEM.md — Cyber Defense Core Component & Token Specification

> **Derived Strictly From:** `.stitch/DESIGN.md` (Stitch Project `5430801479705139596` — `Cyberpunk Webflow Design System` / Asset `assets/443959ccedca4d38b2db5099322fc997`, `Cyber Defense Core`, v1)  
> **Governance Rule:** Every token, color hex, typography rule, spacing value, radius, and component pattern in this specification traces directly to `.stitch/DESIGN.md`. No unobserved components or design tokens have been introduced.

---

## 1. System Overview & Governance

- **System Name:** `Cyber Defense Core` (v1, `DARK`, `FIDELITY`)
- **Primary Polarity:** Dark-mode-only tactical cybersecurity interface (`#101412` canvas, `#0b0f0d` recessed base, `#1c201e` card surface, `#00ff66` phosphor-green accent).
- **Typography Pairing:** `JetBrains Mono` for headings, labels, badges, and technical links; `Inter` for body prose and navigation/footer copy.
- **Radius Policy (Reconciled from `DESIGN.md` §7 & §17):** Use the implemented Screen HTML Tailwind radius scale (`0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `9999px`) for UI components; note that `designMd` prose mentions `0px` sharp corners as an unapplied editorial guideline.

---

## 2. Foundations: Design Tokens

### 2.1 Color Tokens

#### Brand & Interactive Accents
| Token | Hex | Role |
|---|---|---|
| `--color-primary-container` | `#00ff66` | Primary CTA fill, logo mark, card hover border, banner background, icon well hover fill. |
| `--color-on-primary-container` | `#007128` | Dark emerald foreground on `#00ff66` surfaces. |
| `--color-primary` | `#edffe8` | Mint-white foreground accent (pill badge text, wireframe highlight, inline link text). |
| `--color-on-primary` | `#003911` | Foreground paired with `primary`. |
| `--color-primary-fixed` | `#6bff83` | Fixed bright phosphor green. |
| `--color-on-primary-fixed` | `#002107` | Foreground on `primary-fixed`. |
| `--color-primary-fixed-dim` | `#00e55b` | Dimmed primary green / `surface-tint`. |
| `--color-on-primary-fixed-variant` | `#00531b` | Variant foreground on fixed primary. |
| `--color-secondary` | `#d7ffc5` | Pale cyber-lime secondary accent. |
| `--color-on-secondary` | `#053900` | Foreground on `secondary`. |
| `--color-secondary-container` | `#2ff801` | Secondary neon-green container (theme seed `#39ff14`). |
| `--color-on-secondary-container` | `#0f6d00` | Foreground on `secondary-container`. |
| `--color-secondary-fixed` | `#79ff5b` | Fixed neon-lime accent. |
| `--color-on-secondary-fixed` | `#022100` | Foreground on `secondary-fixed`. |
| `--color-secondary-fixed-dim` | `#2ae500` | Dimmed fixed secondary green. |
| `--color-on-secondary-fixed-variant` | `#095300` | Variant foreground on fixed secondary. |
| `--color-accent-lime` | `#E0FF91` | Screen HTML Tailwind lime highlight token. |

#### Surfaces & Neutrals
| Token | Hex | Role |
|---|---|---|
| `--color-surface-container-lowest` | `#0b0f0d` | Deepest recessed surface (footer, nested dark media wells). |
| `--color-neutral-seed` | `#0c100e` | Seed neutral (`overrideNeutralColor`). |
| `--color-surface` | `#101412` | Root `background` / `surface` / `surface-dim`, header backdrop (`80%` opacity + blur), inverted banner CTA fill. |
| `--color-surface-dark` | `#101820` | Screen HTML Tailwind deep navy-charcoal surface token. |
| `--color-surface-container-low` | `#181c1a` | Telemetry hub outer panel and icon inset wells. |
| `--color-surface-container` | `#1c201e` | Default card surface, pill badge fill, diagram container fill. |
| `--color-surface-elevated` | `#19272D` | Screen HTML Tailwind elevated slate-teal surface token. |
| `--color-surface-container-high` | `#272b29` | High-elevation neutral container. |
| `--color-surface-container-highest` | `#323633` | Highest neutral container / `surface-variant`. |
| `--color-surface-bright` | `#363a38` | Brightest neutral surface step. |
| `--color-inverse-surface` | `#e0e3df` | Inverse light surface. |
| `--color-inverse-on-surface` | `#2d312f` | Text on inverse surface. |
| `--color-inverse-primary` | `#006e27` | Primary accent on inverse surface. |

#### Text, Borders, Tertiary & Error
| Token | Hex | Role |
|---|---|---|
| `--color-text-primary` | `#FFFFFF` | Pure white high-emphasis text token (Screen HTML). |
| `--color-on-surface` | `#e0e3df` | Primary off-white text (`on-background` / `on-surface`). |
| `--color-on-surface-variant` | `#b9ccb5` | Secondary muted sage-gray copy and default nav/footer links. |
| `--color-outline` | `#849581` | Higher-contrast muted sage border/divider. |
| `--color-outline-variant` | `#3b4b3a` | Default 1px hairline border across cards, frames, header, and footer. |
| `--color-tertiary` | `#fff9f4` | Warm off-white tertiary token (`on-tertiary`: `#412d00`). |
| `--color-tertiary-container` | `#ffd892` | Warm amber-gold container (`on-tertiary-container`: `#795d23`). |
| `--color-tertiary-fixed` | `#ffdea5` | Fixed warm amber (`on-tertiary-fixed`: `#271900`). |
| `--color-tertiary-fixed-dim` | `#e7c17d` | Dimmed fixed amber (`on-tertiary-fixed-variant`: `#5c4209`). |
| `--color-error` | `#ffb4ab` | Error foreground (`on-error`: `#690005`). |
| `--color-error-container` | `#93000a` | Error container fill (`on-error-container`: `#ffdad6`). |

### 2.2 Typography Tokens

| Token | Family | Size | Weight | Line Height | Tracking |
|---|---|---|---|---|---|
| `headline-lg` | `JetBrains Mono` | `32px` | `700` | `40px` | `-0.02em` |
| `headline-md` | `JetBrains Mono` | `24px` | `600` | `32px` | `0` |
| `headline-sm` | `JetBrains Mono` | `18px` | `600` | `24px` | `0` |
| `body-lg` | `Inter` | `16px` | `400` | `24px` | `0` |
| `body-md` | `Inter` | `14px` | `400` | `20px` | `0` |
| `body-sm` | `Inter` | `12px` | `400` | `16px` | `0` |
| `label-md` | `JetBrains Mono` | `12px` | `500` | `16px` | `0.05em` |
| `label-sm` | `JetBrains Mono` | `10px` | `500` | `14px` | `0.05em` |

### 2.3 Spacing, Radii & Elevation Tokens

- **Spacing:** `space-xs` (`0.25rem` / `4px`), `space-sm` (`0.5rem` / `8px`), `space-md` (`1rem` / `16px`), `space-lg` / `gutter` (`1.5rem` / `24px`), `margin` (`2rem` / `32px`), `space-xl` (`2.5rem` / `40px`).
- **Radii:** `DEFAULT` (`0.25rem` / `4px`), `lg` (`0.5rem` / `8px`), `xl` (`0.75rem` / `12px`), `2xl` (`1rem` / `16px`), `full` (`9999px`).
- **Borders:** `1px solid #3b4b3a` (`border-outline-variant`) default; `1px solid #00ff66` (`border-primary-container`) on card hover.
- **Shadows:** `shadow-lg` on inverted banner CTA button; `shadow-lg shadow-primary-container/20` on Unified Telemetry Hub icon box.

---

## 3. Surface & Elevation Architecture

1. **Level 0 (`#0b0f0d` — `surface-container-lowest`):** Footer canvas and recessed media/wireframe wells (`aspect-video` / thumbnail containers).
2. **Level 1 (`#101412` — `surface`):** Main page background and sticky header (`bg-surface/80 backdrop-blur-md`).
3. **Level 2 (`#181c1a` — `surface-container-low`):** Telemetry hub outer panel and resting icon wells.
4. **Level 3 (`#1c201e` — `surface-container`):** Feature cards, capability cards, pill badges, and central diagram frame.
5. **Level 4 (`#272b29` / `#19272D` — `surface-container-high` / `surface-elevated`):** Elevated panel states.
6. **Level 5 (`#323633` — `surface-container-highest`):** Highest neutral container tier.

---

## 4. Layout & Grid Primitives

- **Page Container:** `max-w-7xl mx-auto px-gutter` (`1280px` max width, `1.5rem` horizontal padding).
- **4-Column Feature Grid:** `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6`.
- **3-Column Capability Grid:** `grid grid-cols-1 lg:grid-cols-3 gap-8`.
- **12-Column Workflow Split (`4 / 4 / 4`):** `grid grid-cols-1 lg:grid-cols-12 gap-8 items-center` (`lg:col-span-4` per column).
- **Footer Grid:** `grid grid-cols-2 md:grid-cols-5 gap-8`.

---

## 5. Navigation & Chrome Specifications

- **Sticky Header:** `sticky top-0 z-50 h-16 border-b border-outline-variant bg-surface/80 backdrop-blur-md`. Contains left square brand indicator (`w-4 h-4 bg-primary-container`) + monospace wordmark, center desktop links (`hidden md:flex items-center gap-8 text-sm text-on-surface-variant hover:text-on-surface`), and right primary CTA (`Book a demo`).
- **Footer:** `bg-surface-container-lowest border-t border-outline-variant` with 5-column responsive grid (`md:grid-cols-5`) and `text-xs text-on-surface-variant` legal/copyright row.

---

## 6. Component Specifications (Observed Only)

1. **Eyebrow Pill Badge:** `inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-xs font-mono text-primary`.
2. **Primary CTA Button:** `bg-primary-container text-on-primary-container font-medium px-6 py-3 rounded hover:opacity-90 transition-opacity` (compact header variant: `px-4 py-2 text-sm`).
3. **Inverted Banner CTA Button:** `bg-surface text-on-surface font-medium px-6 py-3 rounded shadow-lg hover:opacity-90 transition-opacity`.
4. **Inline Monospace Link:** `inline-flex items-center gap-1 text-sm font-mono text-primary hover:underline`.
5. **Feature Card (4-Col):** `bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between hover:border-primary-container transition-colors group`, containing a `w-10 h-10 rounded` icon well, `headline-sm` title, `body-md` description, and `aspect-video rounded bg-surface-container-lowest border border-outline-variant` wireframe preview.
6. **Capability Card (3-Col):** `bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col`, containing an isometric wireframe media header, `headline-sm` title (`Detect`, `Investigate`, `Respond`), `body-md` copy, and inline monospace link.
7. **Workflow Step-List & Central Diagram:** Left and right `lg:col-span-4` step stacks flanking a central `lg:col-span-4` `rounded-xl border border-outline-variant bg-surface-container` graphic.
8. **Unified Telemetry Hub:** `bg-surface-container-low border border-outline-variant rounded-2xl p-8 md:p-12` with `w-16 h-16 rounded-xl bg-surface-container border border-outline-variant text-primary-container shadow-lg shadow-primary-container/20` focal icon box.
9. **Full-Bleed Accent CTA Banner:** `bg-primary-container text-on-primary-container py-16 md:py-20` with centered `headline-lg` heading, `body-lg` copy, and inverted dark CTA button.

---

## 7. Interactive States & Motion Tokens

- **Link Hover:** `transition-colors` (`#b9ccb5` -> `#e0e3df`).
- **Button Hover:** `hover:opacity-90 transition-opacity`.
- **Card Hover:** `hover:border-primary-container transition-colors` (`#3b4b3a` -> `#00ff66`) + `.group-hover` icon well inversion (`bg-surface-container-low text-primary-container` -> `bg-primary-container text-on-primary-container`).
- **Inline Link Hover:** `hover:underline`.

---

## 8. Iconography & Visual Asset Standards

- **Icons:** `Material Symbols Outlined` (`wght,FILL@100..700,0..1`), placed inside `border-outline-variant` dark wells (`w-10 h-10` or `w-16 h-16`) or inline within buttons/links.
- **Illustrations:** Dark-mode isometric/radial wireframes (`#101412`/`#0b0f0d` base, `#00ff66`/`#edffe8` accents) clipped with `overflow-hidden` inside `border-outline-variant` frames.

---

## 9. Responsive Rules & Breakpoint Mapping

| Breakpoint | Prefix | Observed Behavior |
|---|---|---|
| Base (`< 640px`) | *(none)* | 1-col grids, hidden top nav links, 2-col footer, `p-8` / `py-16` section padding. |
| `>= 640px` | `sm:` | Horizontal CTA/button groups (`sm:flex-row`). |
| `>= 768px` | `md:` | Top nav links visible (`md:flex`), 2-col feature grid (`md:grid-cols-2`), 5-col footer (`md:grid-cols-5`), `md:p-12` / `md:py-20`. |
| `>= 1024px` | `lg:` | 4-col feature grid (`lg:grid-cols-4`), 3-col capability grid (`lg:grid-cols-3`), 12-col `4-4-4` workflow split (`lg:grid-cols-12`). |

---

## 10. Accessibility & Contrast Standards

- Pair `#00ff66` (`primary-container`) exclusively with dark foregrounds (`#007128` or `#101412`), never white text.
- Pair dark surfaces (`#101412`, `#181c1a`, `#1c201e`) with `#e0e3df` / `#FFFFFF` for primary text and `#b9ccb5` for secondary text.
- Add explicit `:focus-visible` outlines during application implementation (not yet defined in the Stitch HTML).

---

## 11. Content & Microcopy Guidelines

- Use concise, operational security terminology (`Detect`, `Investigate`, `Respond`, `Book a demo`).
- Use `JetBrains Mono` (`label-md`, `0.05em` tracking) for eyebrows/badges and `Inter` for descriptive paragraphs.

---

## 12. Token Reference (CSS Custom Properties & Tailwind `theme.extend`)

```css
:root {
  --color-background: #101412;
  --color-surface: #101412;
  --color-surface-container-lowest: #0b0f0d;
  --color-surface-container-low: #181c1a;
  --color-surface-container: #1c201e;
  --color-surface-container-high: #272b29;
  --color-surface-container-highest: #323633;
  --color-surface-bright: #363a38;
  --color-surface-dark: #101820;
  --color-surface-elevated: #19272D;
  --color-primary: #edffe8;
  --color-on-primary: #003911;
  --color-primary-container: #00ff66;
  --color-on-primary-container: #007128;
  --color-secondary: #d7ffc5;
  --color-secondary-container: #2ff801;
  --color-accent-lime: #E0FF91;
  --color-tertiary-container: #ffd892;
  --color-on-surface: #e0e3df;
  --color-on-surface-variant: #b9ccb5;
  --color-text-primary: #FFFFFF;
  --color-outline: #849581;
  --color-outline-variant: #3b4b3a;
  --color-error: #ffb4ab;
  --color-error-container: #93000a;
  --font-sans: "Inter", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  --space-gutter: 1.5rem;
  --space-margin: 2rem;
  --radius-default: 0.25rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
  --radius-2xl: 1rem;
  --radius-full: 9999px;
}
```

---

## 13. Excluded / Unobserved Component Categories

Per `.stitch/DESIGN.md` §20, the following categories were **not** present in Stitch Project `5430801479705139596` and are excluded from this specification:
- Form controls (inputs, textareas, selects, checkboxes, radios, validation states)
- Data tables, pagination, and search/filter toolbars
- Modals, drawers, tooltips, toasts, and dropdown menus
- Disabled and `:focus-visible` token definitions

---

## 14. Cross-Document Traceability & Change Control

- Every token and component in `DESIGNSYSTEM.md` maps 1:1 to `.stitch/DESIGN.md` (§1–§21).
- Any future updates to `DESIGNSYSTEM.md` must first be verified against Stitch Project `5430801479705139596` and reflected in `.stitch/DESIGN.md`.
