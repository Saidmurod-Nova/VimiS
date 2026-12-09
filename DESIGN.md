---
name: "VimiS (VireonSpes) — Futuristic Neon Marketplace"
description: "Deep-navy and neon-turquoise design system for the VimiS marketplace and business management ecosystem, supporting Dark (default) and Light themes."
---

## Overview

VimiS (VireonSpes) is a futuristic, technology-driven marketplace and business management platform in Uzbek. The visual identity communicates precision, speed, and scalable digital infrastructure through deep navy surfaces, crisp neon turquoise-green accents, subtle glowing borders, and large geometric typography.

The default experience is **Dark Theme** (`#010614` deep space ground with `#020A1E` secondary space surfaces, `#06122B` elevated cards, and `#00D6A0` / `#00E5A0` neon accents with atmospheric radial gradients and starfield depth). A clean, high-contrast **Light Theme** (`#F5F7FA` ground with `#FFFFFF` cards and `#00B98A` accents) is available via the header theme switcher.

### Do's and Don'ts
- **Do** use deep space navy (`#010614`, `#020A1E`, `#06122B`) as the dominant canvas in Dark Mode, layered with subtle neon-turquoise radial nebula gradients, glowing text highlights, and luminous borders.
- **Do** keep all public UI copy in Uzbek, using authentic VimiS terminology (`Katalog`, `Kategoriyalar`, `Qidiruv`, `Biznes uchun`, `Kuryer bo‘limi`, `Kirish`, `Ro‘yxatdan o‘tish`).
- **Don't** use generic blue or purple SaaS gradients.
- **Don't** invent product prices, ratings, reviews, user counts, or sales statistics on the public landing page.
- **Don't** expose private seller or courier dashboards to unauthenticated visitors; clearly indicate authorization is required.

## Colors

Neon green (`#00D6A0` / `#00E5A0` in dark mode, `#00B98A` in light mode) is the single dominant accent color. Interactive elements use dark navy text (`#010614` / `#0A1728`) on neon green fills to guarantee high legibility and WCAG AA contrast.

```yaml
colors:
  neon-primary: "#00D6A0"
  neon-bright: "#00E5A0"
  dark:
    background: "#010614"
    on-background: "#FFFFFF"
    surface: "#020A1E"
    on-surface: "#FFFFFF"
    surface-container: "#06122B"
    on-surface-container: "#FFFFFF"
    surface-container-high: "#0A1A3A"
    on-surface-container-high: "#FFFFFF"
    on-surface-variant: "#A5B7C9"
    primary: "#00D6A0"
    on-primary: "#010614"
    primary-bright: "#00E5A0"
    on-primary-bright: "#010614"
    outline: "#103B48"
    outline-accent: "#00D6A0"
  light:
    background: "#F5F7FA"
    on-background: "#0A1728"
    surface: "#FFFFFF"
    on-surface: "#0A1728"
    surface-container: "#FFFFFF"
    on-surface-container: "#0A1728"
    surface-container-high: "#EEF3F7"
    on-surface-container-high: "#0A1728"
    on-surface-variant: "#64748B"
    primary: "#00B98A"
    on-primary: "#0A1728"
    outline: "#DCE5E9"
    outline-accent: "#00B98A"
```

## Typography

**Geist** drives display headlines, section titles, body copy, and interactive labels with a unified, modern geometric grotesque feel. **Geist Mono** is used for step indices and technical badges.

```yaml
typography:
  display-lg:
    fontFamily: "Geist"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 64px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Geist"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Geist"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Geist"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Geist"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Geist"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Geist"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Geist"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Geist"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Geist"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.5px
```

## Layout & Spacing

Desktop uses a centered max-width container (`1280px`) with 24px–32px horizontal padding and generous vertical section rhythm (`64px`–`96px`). Mobile (`390px`) stacks all grids to single columns or clean 2-column category tiles with `16px` horizontal padding.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 80px
```

## Elevation & Depth

Hierarchy is expressed through tonal surface stepping (`#020B22` → `#030D25` → `#07152F` → `#0B1C38` in Dark Mode; `#F5F7FA` → `#FFFFFF` in Light Mode) paired with crisp `1px` borders (`#103B48` in Dark Mode, `#DCE5E9` in Light Mode). Interactive cards and primary CTAs feature a restrained neon glow (`rgba(0, 229, 160, 0.35)`) on hover and active states.

## Shapes

Rounded interactive components with consistent corner radii: `12px` for buttons and inputs, `16px` for feature/category cards, `20px` for showcase containers, and `9999px` for status pills and icon toggles.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and purposeful: `150ms` for button hover and border illumination, `250ms` for theme switching and mobile drawer reveals. Respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone**: Confident, clear, modern Uzbek (`o‘`, `g‘`, `‘` standard Latin orthography). Direct action verbs (`Katalogni ko‘rish`, `Biznes uchun`, `Kuryer bo‘limi`, `Kirish`, `Ro‘yxatdan o‘tish`).
- **Restraint**: Concise card copy without fabricated metrics, prices, or testimonials.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
