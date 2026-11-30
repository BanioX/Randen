# UI Cheatsheet

Quelle: https://github.com/emilkowalski/skills, ui-cheatsheet.md, Commit 64eb3de, MIT, angepasst für Randen am 29.11.2026

| Problem | Solution |
| --- | --- |
| Old timestamps read "vor 340 Tagen" | Switch to an absolute date after a week (formatters of `packages/core/src/dates.ts` / `format.ts`) |
| Numbers jitter when they change | `font-variant-numeric: tabular-nums` (amounts, quantities, temperatures) |
| Large headings look off | Tighter tracking like `-0.02em` |
| Body text looks awkward | Cap the line at about 65 characters with `max-width: 65ch` |
| Button feels unresponsive | `transform: scale(0.97)` on `:active` |
| Avatar or photo squished into an oval | `flex-shrink: 0` on it |
| Gradient fade has a visible edge | Eased gradient: extra colour stops along an ease curve |
| Transition still feels off | `filter: blur(2px)` during the transition |
| Dropdown feels sluggish | ease-out under 300 ms, never ease-in |
| Popover grows from the wrong spot | `transform-origin` at the trigger (dialogs stay centred) |
| Count reads "1 Artikel" / "2 Artikel" wrong | Plural forms in `messages.ts` with `Intl.PluralRules`, never hand-built |
