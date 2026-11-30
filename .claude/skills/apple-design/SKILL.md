---
name: apple-design
description: Apple's approach to interface design and fluid, physical motion, translated for Randen's web app on iPhone, iPad and web. Use when building or reviewing gesture-driven UI (drag, swipe actions, sheets), momentum and interruptible transitions, translucent bars and depth, typography (tracking, leading, Dynamic Type), reduced motion, or the design foundations (feedback, spatial consistency, restraint, wayfinding) behind Apple-style interfaces.
---

Quelle: https://github.com/emilkowalski/skills, skills/apple-design/SKILL.md, Commit 64eb3de, MIT, angepasst für Randen am 29.11.2026

# Apple Design

Randen is designed after Apple's Human Interface Guidelines (`docs/design.md`). This skill distils Apple's WWDC design talks (chiefly *Designing Fluid Interfaces*, 2018) for the web platform: CSS, Pointer Events, `requestAnimationFrame`, WAAPI. Randen's own rules win where they are more specific: `docs/design.md`, `docs/ui-kit.md`, `docs/regeln.md` section J and ADR-0036 (five targets at the bottom, settings top right). UI text you write is German (de-CH, «du», «ss», no exclamation marks) and lives in `messages.ts`.

The through-line: **an interface feels alive when motion starts from the current on-screen value, inherits the user's velocity, projects momentum forward, and can be grabbed and reversed at any instant.**

## 1. Response: kill latency

- **Respond on pointer-down, not on release.** Highlight a control the instant it is pressed.
- **Audit every latency** on the input path: debounces, artificial timers, transition waits, the tap delay (`touch-action: manipulation`).
- **Feedback is continuous during the interaction:** a drag, slider or sheet follows the pointer 1:1 the whole way, not only at the end.

## 2. Direct manipulation: 1:1 tracking

The dragged element stays glued to the finger and respects the offset from where it was grabbed. Use Pointer Events with `setPointerCapture`, and keep a short position and timestamp history for the release velocity. No React state per move event: write `transform` directly on the element.

## 3. Interruptibility: the most important principle

- Never lock out input during a transition.
- Animate from the **presentation** (current on-screen) value, never from the logical target; read the live transform on interrupt.
- For gesture-driven motion avoid `@keyframes`; use transitions or a velocity-aware spring that retargets from the current value.
- Decompose 2D motion into independent X and Y.

## 4. Behaviour over animation

Springs respond to new input; fixed-duration animations cannot. Apple thinks in **damping ratio** (1.0 = no overshoot) and **response** (seconds to reach the target, not a duration).

| Interaction | Damping | Response |
| --- | --- | --- |
| Move or reposition | 1.0 | 0.4 |
| Sheet or drawer | 0.8 | 0.3 |

Default to damping 1.0. Add bounce only when the gesture carried momentum (a flick). Randen ships no spring library; for a sheet the CSS curve `cubic-bezier(0.32, 0.72, 0, 1)` over about 500 ms (200 ms for a small floating panel) approximates the iOS sheet. A spring library is a new dependency and needs a reason (CLAUDE.md: free, maintained, slim, permissive licence).

## 5. Velocity handoff

When the finger lifts, the motion continues at the finger's velocity, so there is no seam between dragging and animating. APIs that want relative velocity: `gestureVelocity / (target − current)`.

## 6. Momentum projection

Choose the snap target from where the gesture is going, not from the release point:

```js
// decelerationRate ≈ 0.998 normal, 0.99 snappier
function project(velocityPxPerS, decelerationRate = 0.998) {
  return (velocityPxPerS / 1000) * decelerationRate / (1 - decelerationRate);
}
const target = nearestSnapPoint(current + project(releaseVelocity));
```

## 7. Spatial consistency

Enter and exit along the same path (a sheet from the bottom leaves to the bottom). Anchor menus and popovers to their trigger with `transform-origin`.

## 8. Hint in the direction of the gesture

Intermediate frames point at the outcome; a swipe action reveals its action from the side the finger moves to.

## 9. Rubber-banding

At an edge, resist progressively instead of stopping hard:

```js
function rubberband(overshoot, dimension, c = 0.55) {
  return (overshoot * dimension * c) / (dimension + c * Math.abs(overshoot));
}
```

## 10. Gesture details

- Tap: highlight on down, commit on up; about 10 px of slop; cancel by dragging away.
- Drag or swipe: about 10 px threshold before committing to a direction, then 1:1.
- Recognise plausible gestures in parallel from the first move and cancel the losers; avoid final-state-only events.
- Pay the double-tap delay only where double tap exists.
- Targets at least 44 × 44 px (CLAUDE.md, Definition of Done).

## 11. Frame-level smoothness

Animate only `transform` and `opacity`; add `will-change` only after measuring a shift or dropped frames.

## 12. Materials and depth

Translucent bars (`backdrop-filter: blur()` with a semi-transparent background) let content scroll under the floating chrome, as the tab bar of the five targets does on iOS. Heavier materials separate structure, lighter ones mark controls; never stack two light translucent surfaces. A modal task dims the background; a parallel panel does not. Over translucent surfaces use higher contrast and slightly heavier text. Prefer a soft edge fade over a hard 1 px divider where floating chrome overlaps content. Colours come from the kit tokens (Rotwein, Traube, Kork, Onyx), light and dark.

## 13. Feedback across senses

Feedback fires on the causal moment, in the same frame as the visual, and only where it earns its place. Web haptics are not available on iOS Safari, so the visual feedback must always stand alone; Randen plays no sounds.

## 14. Reduced motion and accessibility

Respond to three signals, and check each new screen with them on:

- **`prefers-reduced-motion: reduce`** («Bewegung reduzieren»): cross-fades instead of slides and springs, no overshoot. `apps/web/src/index.css` already damps motion globally; do not undo it locally.
- **`prefers-reduced-transparency: reduce`:** solid surfaces, no blur.
- **`prefers-contrast: more`:** near-solid backgrounds with a defined border.

Avoid full-screen moving backgrounds, slow loops and abrupt brightness jumps; ease light-dark changes.

## 15. Typography

- Tracking is size-specific: negative on large headings (about `-0.02em`), near 0 on body text.
- Leading tighter on large type, looser on body copy.
- Hierarchy from weight, size and leading together.
- Respect the user's text size: spacing in `rem`/`em`, layouts that grow with text, inputs at least 16 px (iOS zooms otherwise).
- System font only (`system-ui`): Randen loads no foreign fonts (ADR-0006, CSP `'self'`).

## 16. Design foundations

Apple's principles, mapped to Randen's ten checkpoints (`docs/regeln.md`, section J):

1. **Purpose:** decide what not to build; one main action per screen (J8).
2. **Agency:** offer choices, forgive slips with «Rückgängig»; a confirmation only for truly destructive actions (J3, J5).
3. **Responsibility:** act in the person's interest; data stays on the device (ADR-0006); allergens are computed and shown honestly, a missing value is named (ADR-0008).
4. **Familiarity:** same things look and behave the same, follow iOS gestures and the kit (J4); five targets at the bottom, settings top right (ADR-0036).
5. **Flexibility:** iPhone for quick touch, iPad and web for deeper work (ADR-0013); each kitchen chooses its complexity (ADR-0015), and the planned Ansicht «Einfach» (W19) shows only the essentials.
6. **Simplicity, not minimalism:** the common path first, advanced in «Erweitert» (`useDetailed`); sometimes adding context simplifies (J10).
7. **Craft:** every spacing, timing and alignment value is deliberate; nothing breaks on rotation (iPad portrait and landscape).
8. **Delight:** the result of the other seven, never confetti; no praise, no streaks, no counters as bait (regeln C13).

Tactics: feedback in four kinds (status, completion, warning, error; J1, J9); wayfinding (where am I, where can I go, how do I get out; the active target is marked); place controls near what they affect; specific labels in kitchen words (J2).

## 17. Process

Prototype interactively; design interaction and visuals together; test on a real iPhone and iPad, and review motion in slow motion. Send visible changes to Alban with `pnpm preview:shots <route …>`.
