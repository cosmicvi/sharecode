---
name: "ShareCode Design System"
description: "A calm, precise, macOS-inspired design system for ShareCode focused on effortless code and Markdown sharing in light and dark themes."
---

## Overview

ShareCode is a companion product to Harsh Mishra’s portfolio (`harsh-mishra.me`)—calm, editorial, polished, and technical rather than a generic SaaS dashboard. Light mode pairs a cool platinum canvas (`#EEF1F5`) with warm silk editorial surfaces (`#EBE8E2`), soft paper (`#F9FAF7`), and crisp white cards (`#FFFFFF`). Dark mode pairs deep obsidian (`#090B10`) with elevated charcoal (`#11141C`) and slate panels (`#1F1F29` / `#282834`). Accessible cyan (`#006EA6` light / `#58BCF0` dark) is reserved for primary actions, keyboard focus, and active selections. Code and reading surfaces stay solid and high-contrast, while restrained translucent glass is reserved strictly for floating controls and sticky navigation.

## Colors

The palette pairs cool platinum, warm silk, and deep obsidian neutrals with an accessible cyan primary (`#006EA6` light / `#58BCF0` dark). Status hues (`success`, `warning`, `error`) are reserved strictly for state communication and always paired with an icon and text label. Syntax tokens adapt between light and dark modes so code remains crisp and effortless to read in either theme.

```yaml
colors:
  success: "#1A7F37"
  on-success: "#FFFFFF"
  success-container: "#DAFBE1"
  on-success-container: "#0F5323"
  warning: "#9A6700"
  on-warning: "#FFFFFF"
  warning-container: "#FFF8C5"
  on-warning-container: "#633C01"
  light:
    primary: "#006EA6"
    on-primary: "#FFFFFF"
    primary-container: "#005582"
    on-primary-container: "#E0F4FF"
    secondary: "#475569"
    on-secondary: "#FFFFFF"
    secondary-container: "#DCE9F2"
    on-secondary-container: "#1E3A4C"
    tertiary: "#883700"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#AF4900"
    on-tertiary-container: "#FFE3D6"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#EEF1F5"
    on-background: "#11141C"
    surface: "#EEF1F5"
    surface-dim: "#DCE1E8"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F9FAF7"
    surface-container: "#EBE8E2"
    surface-container-high: "#E3E6EC"
    surface-container-highest: "#D9DDE5"
    on-surface: "#11141C"
    surface-variant: "#E3E6EC"
    on-surface-variant: "#434A57"
    outline: "#666E7D"
    outline-variant: "#CDD3DC"
    inverse-surface: "#11141C"
    inverse-on-surface: "#F2F4F8"
    inverse-primary: "#58BCF0"
    syntax-keyword: "#7C3AED"
    syntax-string: "#005582"
    syntax-function: "#006EA6"
    syntax-comment: "#555E6D"
    syntax-number: "#9A3412"
  dark:
    primary: "#58BCF0"
    on-primary: "#062333"
    primary-container: "#006EA6"
    on-primary-container: "#E0F4FF"
    secondary: "#94A3B8"
    on-secondary: "#0F172A"
    secondary-container: "#1F2937"
    on-secondary-container: "#BAE6FD"
    tertiary: "#FFB692"
    on-tertiary: "#562000"
    tertiary-container: "#AF4900"
    on-tertiary-container: "#FFE3D6"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#090B10"
    on-background: "#F2F4F8"
    surface: "#090B10"
    surface-dim: "#090B10"
    surface-bright: "#282834"
    surface-container-lowest: "#090B10"
    surface-container-low: "#11141C"
    surface-container: "#1F1F29"
    surface-container-high: "#282834"
    surface-container-highest: "#323240"
    on-surface: "#F2F4F8"
    surface-variant: "#282834"
    on-surface-variant: "#B8C0CE"
    outline: "#7E8796"
    outline-variant: "#2E3342"
    inverse-surface: "#F2F4F8"
    inverse-on-surface: "#11141C"
    inverse-primary: "#006EA6"
    syntax-keyword: "#D2A8FF"
    syntax-string: "#A5D6FF"
    syntax-function: "#58BCF0"
    syntax-comment: "#8B949E"
    syntax-number: "#FFA657"
```

## Typography

ShareCode pairs **Bodoni Moda** for editorial display and section headings with **Plus Jakarta Sans** for crisp, approachable interface copy and **JetBrains Mono** for all code, line numbers, URLs, and technical labels. Monospaced code uses generous line height so multi-line snippets scan comfortably without eye strain.

```yaml
typography:
  display-lg:
    fontFamily: "Bodoni Moda"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Bodoni Moda"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Bodoni Moda"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Bodoni Moda"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Bodoni Moda"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  code-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  code-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a centered **Fixed-Max-Width Grid** (`1200px` for landing/dashboard, full-bleed bounded workspace for the editor and previewer) with `24px` outer gutters. Tablet (`768px`) collapses multi-column inspector rails into stacked panels or drawers. Mobile (`390px`) uses a fluid single-column layout with `16px` horizontal margins, horizontal scrolling inside code blocks (`overflow-x-auto`), and bottom-sheet or compact menu patterns for secondary actions so the code editor is never squeezed.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is communicated primarily through tonal surface stepping (`surface` → `surface-container-low` → `surface-container-lowest`) paired with restrained `1px` `outline-variant` hairline separators. Floating dialogs, popovers, and the share settings sheet use subtle, diffused ambient shadows (`0 8px 24px rgba(25, 28, 34, 0.08)` in light mode) and crisp borders rather than heavy drop shadows or decorative glass blur that compromises text legibility.

## Shapes

Controls use refined macOS-inspired corner radii: `8px` (`DEFAULT`) for buttons, inputs, and segmented controls; `12px` (`md`) for code frames and cards; `16px` (`lg`) for dialogs and modals; and `9999px` (`full`) for status pills and avatars. Inner nested elements step their radius down cleanly (`inner ≈ outer − padding`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Button presses, copy-link confirmations, and toggle switches settle in `120ms` (`ease-out`), while sheets, dialogs, and collapsible panels enter over `200ms` with a smooth deceleration curve. All transitions respect `prefers-reduced-motion: reduce` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

ShareCode speaks in plain, reassuring, human language—never cryptic developer jargon. Use sentence case for headings, labels, and buttons ("Create a snippet", "Anyone with the link", "Copy link"). Explain privacy and access choices in one clear sentence. Error and empty states always state what happened calmly and offer a concrete next step ("That password didn't match. Try again or ask the owner for a new link.").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`

