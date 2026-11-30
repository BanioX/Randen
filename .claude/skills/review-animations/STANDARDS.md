# Animation Standards Reference

Quelle: https://github.com/emilkowalski/skills, skills/review-animations/STANDARDS.md und skills/animation-performance/SKILL.md, Commit 64eb3de, MIT, angepasst für Randen am 29.11.2026

Cite these values in findings instead of approximating. Where the kit in `apps/web/src/index.css` already defines a token, the token wins.

## Should it animate?

| Frequency | Decision |
| --- | --- |
| 100+ times a day (keyboard, the five targets, list navigation) | No animation |
| Tens of times a day (hover, frequent toggles) | Remove or drastically reduce |
| Occasional (dialogs, sheets, toasts) | Standard animation |
| Rare or first time (Einrichten, empty state, finished Inventur) | Small calm moment allowed; no praise or confetti (regeln C13) |

## Easing

Entering or exiting → ease-out · moving on screen → ease-in-out · hover or colour → ease · constant motion → linear. Never ease-in for UI.

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1); /* iOS-like sheet */
```

## Duration

| Element | Duration |
| --- | --- |
| Press feedback | 100–160 ms |
| Tooltips, small popovers | 125–200 ms |
| Dropdowns, selects | 150–250 ms |
| Dialogs, sheets | 200–500 ms (small floating panel about 200 ms) |

UI under 300 ms; dialogs, sheets and toasts are the exceptions.

## Physics

- Never `scale(0)`: `scale(0.9–0.97)` + `opacity: 0`.
- Popovers from their trigger (`transform-origin` on the trigger side); dialogs centred.
- Press: `transform: scale(0.97)` on `:active`, `transition: transform 160ms var(--ease-out)`.
- Gestures: dismiss on distance or velocity (`Math.abs(distance) / elapsedMs > ~0.11`); damping past boundaries; pointer capture; ignore extra touch points; momentum and bounce only after a flick, bounce 0.1–0.3.

## Interruptibility

Transitions retarget from the current value; keyframes restart from zero. Rapidly triggered UI uses transitions. Entry without JS: `@starting-style`, fallback `data-mounted`. Asymmetric: hold 2 s linear, release 200 ms ease-out.

## Performance

| Tier | Properties | Cost |
| --- | --- | --- |
| Composite only | `transform`, `opacity` | Cheapest |
| Paint + composite | `box-shadow`, `border-radius`, `color` | Redraw every frame |
| Layout + paint + composite | `width`, `height`, `padding`, `margin`, `top`, `left` | Most expensive |

Swap down: size → `scale()`; position → `translate()` (percentages are relative to the element); show and hide → `opacity` then `visibility: hidden`; shadow → opacity of a pre-shadowed layer. CSS and WAAPI can run off the main thread; rAF loops cannot. Never `transition: all`. No per-frame React state. No CSS variable on a parent for a child's transform. Animated blur under 20 px. `will-change: transform` only after a measured shift.

## Accessibility: «Bewegung reduzieren»

```css
@media (prefers-reduced-motion: reduce) {
  .element { animation-name: fade; } /* opacity only, no movement */
}
@keyframes fade { from { opacity: 0; } }
@media (hover: hover) and (pointer: fine) {
  .element:hover { /* hover motion only here */ }
}
```

Reduced means fewer and gentler, not zero. Also respect `prefers-reduced-transparency` and `prefers-contrast`.

## Stagger

30–80 ms between items, non-uniform, total under about 300 ms, one entrance per container, never blocking interaction, never on lists seen many times a day. Under reduced motion the group appears together.

## Debugging

Slow motion (2–5× duration or the DevTools Animations panel), frame by frame, real iPhone and iPad for gestures, fresh eyes the next day.
