# Performance Cheatsheet

Quelle: https://github.com/emilkowalski/skills, performance-cheatsheet.md, Commit 64eb3de, MIT, angepasst für Randen am 29.11.2026

| Problem | Solution |
| --- | --- |
| Animation stutters | Animate `transform`/`opacity`, not `width`/`top`/`margin` |
| Long list scrolls slowly | Paginate or render only what is visible; Randen has no endless lists (regeln C13) |
| Blur causes jank | Keep animated `blur()` under 20 px |
| Shadow animation is choppy | Animate opacity of a pre-shadowed layer, or `filter: drop-shadow()` and measure |
| Random properties animate | No `transition: all`; list exact properties |
| React re-renders every frame | Write to `ref.current.style`, not state, in pointer or scroll handlers |
| Drag gets laggier as content grows | Set `transform` on the element, not a CSS variable on the parent |
| Jank only while loading or navigating | Use CSS or WAAPI so the animation runs off the main thread |
| Element shifts 1 px as motion starts | `will-change: transform`, only once you see it |

Judge on a real iPhone or iPad, not a fast laptop: on a 120 Hz screen the frame budget is 8 ms.
