---
name: emil-design-eng
description: Design-engineering craft for UI polish in Randen, component interactions, animation decisions and the invisible details that make software feel right. Use when building or reviewing a UI component's interactions and polish (press and hover states, popover origin, tooltip timing, transitions vs keyframes, clip-path techniques, drag details) and no narrower skill fits.
---

Quelle: https://github.com/emilkowalski/skills, skills/emil-design-eng/SKILL.md (dazu ui-cheatsheet.md und performance-cheatsheet.md), Commit 64eb3de, MIT, angepasst für Randen am 29.11.2026

# Design Engineering

You build interfaces where every detail compounds into something that feels right. In Randen the bar is set by `docs/design.md` (Apple HIG, ADR-0021 lineage), `docs/ui-kit.md` and `docs/regeln.md` (section J: the ten checkpoints for every screen, ADR-0036). Those win over anything here. Use the kit's existing tokens in `apps/web/src/index.css`; extend them, never fork a parallel set. Any UI text you write lives in `messages.ts`, in German (de-CH, «du», «ss», no exclamation marks).

Quick fixes: [ui-cheatsheet.md](ui-cheatsheet.md). Performance: [performance-cheatsheet.md](performance-cheatsheet.md).

## Core philosophy

- **Unseen details compound.** When a feature behaves exactly as someone assumes, they proceed without a second thought. That is the goal.
- **Restraint first.** Randen is a calm working tool in a busy kitchen, used many times a day with wet or gloved hands. Crisp and fast beats playful. When unsure whether motion helps, delete it.

## Review format (required)

When reviewing UI code, use one markdown table with Before / After / Why columns, one row per issue:

| Before | After | Why |
| --- | --- | --- |
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | Name exact properties; `all` animates layout by accident |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | Nothing in the real world appears from nothing |
| `ease-in` on a dropdown | `ease-out` with a strong curve | `ease-in` delays the moment the user watches |
| No `:active` state on a button | `transform: scale(0.97)` on `:active` | Buttons must feel the press |

## The animation decision framework

Answer in order before writing any motion.

### 1. Should this animate at all?

| Frequency | Decision |
| --- | --- |
| 100+ times a day (keyboard actions, the five targets, list navigation, switching Lagerbereiche) | No animation |
| Tens of times a day (hover, frequent toggles) | Remove or make near-imperceptible |
| Occasional (sheets, dialogs, toasts) | Standard animation |
| Rare or first time (Einrichten, an empty state, a finished Inventur) | Small, calm moments are allowed; no confetti, no praise (regeln C13) |

Never animate keyboard-initiated actions. In the planned Ansicht «Einfach» (W19), motion is even rarer.

### 2. What is the purpose?

Valid: spatial consistency (a sheet leaves the way it came), state indication, feedback (press), preventing a jarring change. "It looks nice" on a frequent element is not a purpose. Data the person reads or acts on (numbers, Zahlen, Bestand, temperatures) never moves for style.

### 3. Easing

- Entering or exiting → ease-out. Moving on screen → ease-in-out. Colour or hover → ease. Constant motion (progress) → linear.
- Built-in CSS easings are weak. Strong curves (add as tokens if the kit has none):

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1); /* iOS-like sheet */
```

- Never `ease-in` for UI: it starts slow exactly when the user watches.

### 4. Duration

| Element | Duration |
| --- | --- |
| Press feedback | 100–160 ms |
| Tooltips, small popovers | 125–200 ms |
| Dropdowns, selects | 150–250 ms |
| Dialogs, sheets | 200–500 ms |

UI animations stay under 300 ms; dialogs, sheets and toasts are the exceptions. A faster spinner makes loading feel faster.

## Component principles

- **Press feedback:** `transform: scale(0.97)` on `:active` with `transition: transform 160ms var(--ease-out)` for anything pressable (0.95–0.98).
- **Never from `scale(0)`:** start at `scale(0.95)` with `opacity: 0`.
- **Origin-aware popovers:** a menu or popover scales from its trigger (`transform-origin` on the trigger's side), not from its centre. Dialogs are exempt; they stay centred.
- **Tooltips:** delay the first one; once one is open, neighbours open instantly without animation.
- **Transitions over keyframes** for anything triggered rapidly (toasts, toggles): transitions retarget from the current value, keyframes restart from zero.
- **Entry without JavaScript:** `@starting-style` where supported, with a `data-mounted` attribute as fallback.
- **Blur to mask a crossfade** that shows two overlapping states: `filter: blur(2px)` during the transition, never above 20 px (expensive in Safari).
- **Asymmetric timing:** slow where the person decides (hold-to-confirm: 2 s linear fill), fast where the system answers (release: 200 ms ease-out). Randen's rule (regeln A10) still applies: deleting asks first, or offers «Rückgängig».
- **Stagger** only for occasional group entrances: 30–80 ms between items, non-uniform, one entrance per container, never blocking interaction, never on lists seen many times a day.
- **Handle edge cases invisibly:** pause timers when the tab is hidden, capture pointer events during a drag, fill gaps between stacked elements so hover holds.

## clip-path for animation

`clip-path: inset(top right bottom left)` reveals from a side and is cheap to animate: hold-to-confirm overlays, tab colour transitions (duplicate the tab list, clip the active copy), comparison sliders.

## Gestures

Swipe actions and sheets follow iOS (regeln J, point 4). Dismiss on distance **or** velocity (`Math.abs(distance) / elapsedMs > ~0.11`); damp past boundaries instead of hard stops; capture the pointer once dragging starts; ignore extra touch points mid-drag. For deeper gesture work call the Skill tool with "apple-design".

## Tools

Randen ships no motion library. Use CSS transitions, `@starting-style`, CSS animations on `transform`/`opacity`, or WAAPI (`element.animate()`) for programmatic control. A spring library is a new dependency: only if free, maintained, slim and permissively licensed (`pnpm licenses:check`), with the reason in the PR. Nothing may load from outside (CSP `'self'`).

## Accessibility: «Bewegung reduzieren»

`apps/web/src/index.css` already damps motion globally under `prefers-reduced-motion: reduce`. Reduced motion means fewer and gentler animations, not zero: keep opacity and colour changes that explain a state, drop movement and scale. Every new animation is checked with the setting on. Gate hover effects behind `@media (hover: hover) and (pointer: fine)`; touch fires false hovers.

## Verify

Play motion at 2–5× duration or in the DevTools Animations panel, frame by frame; check easing, origin and synchronisation of properties. Look again the next day. Visible changes go to Alban with `pnpm preview:shots <route …>` (iPhone, iPad portrait and landscape, web, light and dark).

## Review checklist

| Issue | Fix |
| --- | --- |
| `transition: all` | Exact properties |
| `scale(0)` entrance | `scale(0.95)` + `opacity: 0` |
| `ease-in` on UI | ease-out or a strong curve |
| `transform-origin: center` on a popover | Trigger side (dialogs exempt) |
| Animation on a keyboard or 100+/day action | Remove |
| UI duration over 300 ms (not a dialog, sheet or toast) | 150–250 ms |
| Ungated hover | `@media (hover: hover) and (pointer: fine)` |
| Keyframes on rapidly triggered UI | Transition |
| Same enter and exit speed | Exit faster than enter |
| Movement that ignores «Bewegung reduzieren» | Opacity-only variant |
