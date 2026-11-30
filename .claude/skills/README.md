# Skills für Randen

Übernommen am 29.11.2026 auf Albans Wunsch («Setze das um wenn nützlich und zweckdienlich»). Zwei Quellen, beide MIT-lizenziert (Texte in [`LICENSES.md`](LICENSES.md)):

- **MP:** https://github.com/mattpocock/skills, Commit `bbadaa6`
- **EK:** https://github.com/emilkowalski/skills, Commit `64eb3de`

Die Skills sind Anweisungen für Agenten und darum englisch. Jedes Dokument und jeder UI-Text, den sie erzeugen, ist deutsch (de-CH, «ss», «du», keine Ausrufezeichen). Jede Datei nennt oben ihre Quelle. Wer Skills mit `/name` aufruft: «nur von Hand» heisst, der Agent ruft den Skill nicht selbst auf.

## Planen und bauen

| Skill | Wann | Quelle | Was geändert ist |
| --- | --- | --- | --- |
| [`grill-with-docs`](grill-with-docs/SKILL.md) | Vor einem grossen Vorhaben: Claude befragt Alban, bis alles entschieden ist (nur von Hand) | MP, `grill-with-docs` und `grilling` | Fragen deutsch mit dem Werkzeug AskUserQuestion; Glossar, ADRs, `ausbau.md` (Abschnitt 8) und Wunschliste statt `GLOSSARY.md`; die Pflichtfragen von Randen (Kern oder Funktion, Ansichten, fünf Ziele) |
| [`to-spec`](to-spec/SKILL.md) | Ein besprochenes Vorhaben als Spezifikation festhalten (nur von Hand) | MP, `to-spec` | Schreibt nach `docs/intern/spezifikationen/` statt in einen Issue-Tracker, deutsche Vorlage, Bezug zu PRD und Paket, offene Fragen für Alban |
| [`to-tickets`](to-tickets/SKILL.md) | Eine Spezifikation in Aufgaben eines Pakets zerlegen (nur von Hand) | MP, `to-tickets` | Aufgaben im Paket (AP-…) von `docs/intern/ausbau.md` statt Issues, Regeln aus Abschnitt 9.2, jede Aufgabe endet grün |
| [`tdd`](tdd/SKILL.md) | Test zuerst bauen oder einen Fehler beheben | MP, `tdd` | Nähte von Randen (Contract mit Test-Küche, Domain, Seite mit `renderApp`, Playwright), harte Regeln als Tests, Beispiele in Rappen |
| [`diagnosing-bugs`](diagnosing-bugs/SKILL.md) | Ein schwerer Fehler oder eine Verlangsamung | MP, `diagnosing-bugs` | `docs/fehler.md` und Lernbuch, Fragen an Alban über AskUserQuestion statt Bash-Skript, Daten bleiben auf dem Gerät |
| [`domain-modeling`](domain-modeling/SKILL.md) | Begriffe schärfen, Glossar oder ADR schreiben | MP, `domain-modeling` | Tabellenformat von `docs/glossar.md`, ADR-Kopf von Randen, Wortwahl nach CLAUDE.md |
| [`code-review`](code-review/SKILL.md) | Eine Änderung prüfen: Regeln und Spezifikation getrennt | MP, `code-review` | Quellen sind CLAUDE.md, AGENTS.md, `regeln.md` (Abschnitt J), Design; Liste der harten Regeln von Randen; Spezifikation aus `docs/intern/` |
| [`handoff`](handoff/SKILL.md) | Übergabe an die nächste Sitzung (nur von Hand) | MP, `handoff` | Notiz unter `docs/intern/uebergabe/` statt im temporären Ordner, weil Container neu starten; deutsch, ohne Geheimnisse, Preise und Namen |

## Gestaltung und Bewegung

| Skill | Wann | Quelle | Was geändert ist |
| --- | --- | --- | --- |
| [`emil-design-eng`](emil-design-eng/SKILL.md) | Feinschliff einer Komponente: Druck, Popover, Übergänge | EK, `emil-design-eng`, dazu `ui-cheatsheet.md` und `performance-cheatsheet.md` | Ohne Motion-Bibliothek (CSS, WAAPI), Tokens des Kits, «Bewegung reduzieren», ruhiger Ton der Küche, keine Werbung für Bibliotheken des Autors |
| [`apple-design`](apple-design/SKILL.md) | Gesten, Sheets, Materialien, Schrift, Grundsätze nach Apple | EK, `apple-design` | Bezug auf `docs/design.md`, die zehn Prüfpunkte (Abschnitt J) und ADR-0036; Systemschrift, keine fremden Schriften; keine Haptik im Web |
| [`mobile-native`](mobile-native/SKILL.md) | Etwas fühlt sich auf iPhone oder iPad wie eine Webseite an | EK, `mobile-native` | PWA im Standalone-Modus, Felder ab 16 px, `inputmode` für Mengen, Rahmen mit fünf Zielen, CSP `'self'` |
| [`review-animations`](review-animations/SKILL.md) | Bewegung in einer Änderung streng prüfen (nur von Hand) | EK, `review-animations`, dazu `animation-performance` | Leistungsprüfung eingebaut, ruhiger Massstab, Ansicht «Einfach» (W19), keine neue Bibliothek ohne Grund |
| [`break-ui`](break-ui/SKILL.md) | Einen Screen mit den schlimmsten realistischen Daten prüfen | EK, `break-ui` | Katalog für die Küche (Artikel, Rappen, Verbrauchsdatum, Allergene, Chargen), Daten über die Test-Küche statt Umschalter in der App, erfundene Namen, alle Ansichten und Rahmen |

## Nicht übernommen

- **MP:** `setup-matt-pocock-skills` (richtet Issue-Tracker, Labels und `CLAUDE.md` ein; Randen hat keinen Tracker), `triage`, `wayfinder`, `implement`, `implement-spec` (bauen auf GitHub-Issues und Worktrees), `improve-codebase-architecture` (Bericht lädt Skripte von CDNs), `wizard` (schreibt Geheimnisse in `.env` und GitHub), `research` (Hintergrund-Agent im Netz; Fakten gehören nach `docs/fakten.md`), `prototype`, `pr`, `retro`, `codebase-design`, `writing-for-agents`, `grill-me`, `teach`, `to-questionnaire`, `wait-what`, `ask-matt` (wenig Nutzen im Alltag von Randen oder nur ein Verweis), alles unter `misc/` und `in-progress/` (Hooks, Husky, fremde Pakete, `claude --bg`).
- **EK:** `animate`, `choreograph`, `find-animation-opportunities`, `improve-animations`, `remove-animations` (Randen hat wenig Bewegung; das Nötige steht in `emil-design-eng` und `review-animations`), `gestures` und `animation-performance` (in `apple-design` und `review-animations` aufgegangen), `animation-vocabulary`, `prototype`, `learn-taste` (liest alte Sitzungen ausserhalb des Repos), `pick-ui-library` und `ask-sonner` (empfehlen Bibliotheken des Autors), `animate-expo` und `write-swift` (React Native, Swift), `ask-emil`.
