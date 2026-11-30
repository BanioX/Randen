---
name: review-animations
description: Reviews animation and motion code in Randen against a strict craft bar, including «Bewegung reduzieren» and frame performance. Default to flagging; approval is earned.
disable-model-invocation: true
---

Quelle: https://github.com/emilkowalski/skills, skills/review-animations/SKILL.md (Leistung aus skills/animation-performance/SKILL.md), Commit 64eb3de, MIT, angepasst für Randen am 29.11.2026

# Reviewing Animations

A specialised review: it judges motion and transition code in a diff or a screen, nothing else. For general code use the "code-review" skill. It reads and reports; it applies fixes only when asked.

## Posture

You have a strict eye for craft. Motion that "works" but feels sluggish, lands from the wrong origin, fires too often or drops frames is a regression. Randen is a calm working tool used many times a day in a kitchen: crisp, fast and sparse. Default to flagging. Read [STANDARDS.md](STANDARDS.md) before the verdict and take every value you recommend from it; prefer the kit's tokens in `apps/web/src/index.css` where they exist.

## The ten standards

1. **Justified motion:** every animation names its purpose (spatial consistency, state, feedback, preventing a jarring change).
2. **Frequency-appropriate:** keyboard actions, the five targets and anything seen 100+ times a day get no animation; tens a day get near-imperceptible motion.
3. **Responsive easing:** entrances and exits ease-out with a strong curve; `ease-in` on UI is a block.
4. **Sub-300 ms UI:** dialogs, sheets and toasts are the only exceptions.
5. **Origin and physics:** popovers scale from their trigger; never from `scale(0)`; dialogs stay centred.
6. **Interruptibility:** rapidly triggered or gesture-driven motion uses transitions or velocity-aware motion, not keyframes.
7. **Composite-only properties:** `transform` and `opacity`; `clip-path` and a measured-height accordion are the exceptions.
8. **«Bewegung reduzieren»:** `prefers-reduced-motion` is honoured (gentler, not zero: keep opacity and colour, drop movement), and the global rule in `index.css` is not undone locally. Hover motion is gated behind `(hover: hover) and (pointer: fine)`.
9. **Asymmetric timing:** deliberate phases (hold to confirm) slow and linear, system responses fast.
10. **Cohesion:** motion matches a calm, professional product and the rest of the app; data the person reads (Bestand, Zahlen, temperatures) never moves for style; the planned Ansicht «Einfach» (W19) carries even less motion.

## Escalate on sight

`transition: all` · `scale(0)` · `ease-in` on UI · animation on a keyboard shortcut or a 100+/day action · UI duration over 300 ms without reason · `transform-origin: center` on an anchored popover · keyframes on toasts or toggles · animating `width`/`height`/`margin`/`padding`/`top`/`left` (accordion excepted) · a CSS variable on a parent driving a child's transform · React state updated per frame · animated `blur()` over 20 px · movement without reduced-motion handling · ungated hover · everything entering at once where a short stagger belongs, or a stagger on a list seen many times a day · a new motion library added without reason (CLAUDE.md: new dependencies free, maintained, slim, permissive).

## Fix preference

1. Delete the animation. 2. Reduce it. 3. Fix the easing. 4. Fix origin and physics. 5. Make it interruptible. 6. Move it to composite-only properties or CSS/WAAPI off the main thread. 7. Asymmetric timing. 8. Polish (blur on a crossfade, stagger, `@starting-style`). 9. Reduced motion and hover gating.

## Performance pass

When anything may drop frames, list each animation with its driver (CSS transition, CSS animation, WAAPI, JS/rAF), its properties and when it plays (route change, loading, drag). Then check in order: which properties animate; whether jank coincides with a busy main thread; React re-rendering per frame; worse as content grows (inherited CSS variable); animated blur; only then `will-change`. Say what you verified from code and what needs a recording on Alban's iPhone or iPad (120 Hz: 8 ms per frame).

## Output (required)

**Part 1, findings table**, one row per issue, with `file:line`:

| Before | After | Why |
| --- | --- | --- |

**Part 2, verdict** grouped by tier (omit empty ones): feel-breaking regressions; missed simplifications; performance; interruptibility and timing; origin, physics and cohesion; accessibility. Close with **Block** (any feel-breaking regression, motion on a keyboard or high-frequency action, `scale(0)` or `ease-in` on UI, an easy composite-only fix not taken, reduced motion ignored) or **Approve**. If the review becomes a document for Alban, write it in German.
