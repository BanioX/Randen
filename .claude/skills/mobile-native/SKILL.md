---
name: mobile-native
description: Make Randen feel native on iPhone and iPad: the small CSS and meta-tag fixes that separate "a website in a browser" from an installed app. Covers sticky hover states, tap highlight flashes, the 100vh bug, inputs that zoom the page, laggy taps, pull-to-refresh hijacking scroll, content under the notch and home indicator, long-press selecting button text, carousels scrolling the wrong way, mismatched status bars, and testing on real hardware. Use when a screen is built for or reviewed on a phone or tablet, when something "works in Chrome but feels wrong on the iPhone", or when touching the PWA shell, a sheet, a carousel, a full-screen layout or any touch interaction.
---

Quelle: https://github.com/emilkowalski/skills, skills/mobile-native/SKILL.md, Commit 64eb3de, MIT, angepasst für Randen am 29.11.2026

# Feeling Native On Mobile

A fix-it skill. It removes, one by one, the tells that give a web app away on a phone. It does not design motion (call the Skill tool with "emil-design-eng") or review it ("review-animations"). Randen is a PWA for iPhone, iPad and web (ADR-0013) and is often used installed, in standalone mode.

## Posture

The device is the source of truth. Desktop emulation does not reproduce sticky hover, the tap delay, rubber-banding, safe areas or the keyboard. If you cannot run it on hardware, say which fixes you verified from code and which Alban must confirm on his iPhone or iPad.

Two failure modes, the first worse: fixing only what the desktop shows; reaching for JavaScript where CSS or a meta tag does it.

## Hard rules

1. **Every fix ships with its reason.** `user-select: none` on a button is right, on body text a defect.
2. **Media queries over device sniffing:** `(hover: hover)`, `(pointer: fine)`, `env()`, `dvh`. Never branch on user agent or width to guess touch.
3. **Touch and mouse are not exclusive:** an iPad with a trackpad, a laptop with touch. Gate by capability.
4. **Never disable zoom.** No `user-scalable=no`, no `maximum-scale=1`. Fix the input size instead (Randen: no field under 16 px).
5. **Test on hardware before calling it done.**
6. **Randen's frame stays intact:** five targets at the bottom, settings top right (ADR-0036); nothing hidden behind bars, no sideways scrolling (Definition of Done).

## Symptom table

| Problem | Solution |
| --- | --- |
| Hover state stuck after tap | `@media (hover: hover) and (pointer: fine)` (Tailwind 4's `hover:` already compiles to `(hover: hover)`) |
| Grey flash on tap | `-webkit-tap-highlight-color: transparent`, plus an `:active` state |
| Layout has the wrong height | `100dvh` for the app shell, `100svh` for a first screen |
| Page zooms into an input | Input font size at least 16 px |
| Tap feels laggy | Feedback on `:active`/`pointerdown` + `touch-action: manipulation` |
| Pull-to-refresh or page bounce hijacks scroll | `overscroll-behavior: none` on `html, body`, `contain` on inner scrollers |
| Content under the notch or home indicator | `viewport-fit=cover` + `env(safe-area-inset-*)` |
| Long-press selects button text | `user-select: none` and `-webkit-touch-callout: none` on controls only |
| Carousel scrolls the page vertically | `touch-action: pan-y` on the horizontal surface, or native scroll snap |
| Status bar colour does not match | `theme-color` per colour scheme, manifest colours to match |
| Right in Chrome, wrong on the iPhone | Real hardware |

## The fixes

1. **Sticky hover.** Every `:hover` style behind `(hover: hover) and (pointer: fine)`. Touch users get press feedback through `:active`.
2. **Tap highlight.** Set `-webkit-tap-highlight-color: transparent` once on `html`, then make sure every tappable element has its own `:active` state.
3. **Height.** `100vh` is the largest viewport and overflows under the browser chrome. Use `100dvh` for the shell and sheets, `100svh` for first screens.
4. **Input zoom.** iOS zooms on inputs under 16 px and does not zoom back. While there, set the keyboard: `inputmode="decimal"` for quantities and amounts, `inputmode="numeric"` for codes, `enterkeyhint` («Weiter», «Fertig» via the label of the next action), `autocapitalize="none"` and `autocorrect="off"` for codes (regeln J5: prevent errors before reporting them).
5. **Lag.** `touch-action: manipulation` on buttons and links removes the double-tap wait; style `:active` (100–160 ms, ease-out) so feedback comes on press, not on release.
6. **Overscroll.** `overscroll-behavior: none` on the root in the app shell; `overscroll-behavior: contain` on a sheet's content or an inner list so the page behind does not move. Never `touchmove` + `preventDefault()`.
7. **Safe areas.** `viewport-fit=cover` in the viewport meta, then pad the fixed header, the bar of the five targets, toasts and sheets with `env(safe-area-inset-top / bottom, 0px)`. Without the meta tag the values are 0.
8. **Long-press.** `user-select: none; -webkit-user-select: none; -webkit-touch-callout: none` on buttons, tabs, chips, drag handles. Never on content: people copy Lieferanten-Nummern, Chargen and error messages.
9. **Axes.** `touch-action` names what the browser may still do: `pan-y` on a horizontal carousel, `pan-x` on a vertical sheet handle, `none` only on surfaces that own every axis. Prefer `scroll-snap-type: x mandatory` for native carousels.
10. **Status bar.** One `theme-color` per scheme matching the top of the page (light and dark, kit colours), `color-scheme: light dark`, and the same colours as `theme_color`/`background_color` in the web app manifest. In standalone mode `apple-mobile-web-app-status-bar-style` decides the bar.
11. **Hardware.** Run the dev server on the LAN, open it by IP, inspect with Safari's Web Inspector. Test an older device, with the keyboard open, in iPad portrait and landscape, and as the installed app. Change the shell only through the existing places (`apps/web/index.html`, the PWA config, `index.css`), and check that nothing new loads from outside (CSP `'self'`).

## Baseline

Check that the shell has this floor; add what is missing in the existing files rather than in components:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
<meta name="theme-color" media="(prefers-color-scheme: light)" content="<top colour, light>" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="<top colour, dark>" />
```

```css
html {
  -webkit-tap-highlight-color: transparent;
  -webkit-text-size-adjust: 100%;
  overscroll-behavior: none;
}
input, textarea, select { font-size: 16px; }
button, a, [role="button"] { touch-action: manipulation; }
button, [role="button"] { user-select: none; -webkit-user-select: none; }
```

## Never ship

| Never | Instead |
| --- | --- |
| `user-scalable=no` or `maximum-scale=1` | 16 px inputs |
| Ungated `:hover` | `(hover: hover) and (pointer: fine)` |
| `100vh` for the shell or bottom-pinned UI | `100dvh` |
| Press feedback on `click` only | `:active` / `pointerdown` |
| `touchmove` + `preventDefault()` | `overscroll-behavior` |
| `user-select: none` on `body` | Only on controls |
| `env(safe-area-inset-*)` without `viewport-fit=cover` | The meta tag |
| One `theme-color` for both schemes | One per scheme |
| User-agent sniffing | Capability media queries |
| "Fixed" from device emulation | Real hardware |

## Output

Apply the fixes. Then, in a few lines: what was wrong (symptom and why), what changed (file and declaration), and what needs Alban's device. Visible changes: `pnpm preview:shots <route …>`; then `pnpm check` (ALL=GREEN) and `pnpm e2e`.
