# ADR-0041: Hinweis auf eine neue Version statt stillem Austausch

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Claude, im Auftrag von Alban (Phase 1b, «App und Desktop», Teil B)
- **Betrifft:** [ADR-0003](0003-architecture-and-boundaries.md) (Service Worker), [ADR-0006](0006-data-stays-on-the-device.md) (nichts verlässt das Gerät)

## Kontext

Mit `registerType: 'autoUpdate'` holte der Service Worker jede neue Version still und übernahm die Seite. Eine offene App tauschte ihren Code unter den Händen der Person; ein halb ausgefülltes Formular konnte dabei verloren gehen, und eine installierte App auf dem Home-Bildschirm merkte oft tagelang nichts, weil der Browser nur beim Öffnen nach einer neuen Version fragt. Gegen veraltete Seiten-Bausteine gibt es schon `app/new-version.ts` (ein Neuladen mit Zeitsperre); das bleibt als Netz darunter.

## Entscheid

1. **`registerType: 'prompt'`**, `injectRegister: false`: die App meldet den Service Worker selbst an (`app/service-worker-update.ts`) und schickt `SKIP_WAITING`, wenn die Person tippt. `virtual:pwa-register/react` fällt weg, weil es `workbox-window` braucht und das eine neue Abhängigkeit wäre. Die neue Version wartet im Hintergrund, bis die Person sie annimmt.
2. **Ein ruhiger Hinweis** («Eine neue Version ist bereit.», «Neu laden», «Später») schwebt über der Tab-Leiste, nimmt nie den Platz der Leiste und lädt nie von selbst neu. «Später» blendet ihn für den Besuch aus; beim nächsten Öffnen fragt er wieder.
3. **Zurück im Vordergrund** fragt die App höchstens einmal pro Stunde nach einer neueren Worker-Datei (`registration.update()`, eigene Adresse, keine Daten). So erreicht ein Release auch eine App, die lange offen bleibt.
4. **Offline bleibt unverändert:** Precache und Workbox-Einstellungen sind dieselben; der Rauchtest «works without a network after the first load» bleibt grün. Der alte Worker bedient die Seite weiter, bis die Person neu lädt, so passen Code und Dateien immer zusammen.
5. Eingetragen als Erweiterung von SE-04 in [`../nebenwirkungen.md`](../nebenwirkungen.md).

## Verworfen

- **Weiter still tauschen:** verliert Eingaben und zeigt der Person nie, dass sich etwas geändert hat.
- **Sofort neu laden:** dasselbe Problem, nur lauter.
- **Dialog mit Sperre:** blockiert die Arbeit in der Küche; der Hinweis ist eine Zeile, kein Fenster.
