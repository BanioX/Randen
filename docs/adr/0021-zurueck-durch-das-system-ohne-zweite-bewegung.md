# ADR-0021: Zurück durch das System ohne zweite Bewegung

- **Status:** angenommen
- **Datum:** 2026-11-17, ergänzt am 2026-11-23 (Abschnitt «Nachtrag»)
- **Entscheid von:** Claude, als kleiner Entscheid nach [CLAUDE.md](../../CLAUDE.md), Arbeitsweise 1. Alban kann ihn ändern.
- **Betrifft:** [ADR-0013](0013-iphone-ipad-web.md) (Seitenübergänge und Zurückwischen nach Rettich-ADR-0088 und Rettich-ADR-0091)

## Kontext

Alban, 17.11.2026, mit einer Bildschirmaufnahme aus der installierten App auf dem iPhone: «Wenn man zurückwischt, ist es nicht so flüssig wie Rettich, sondern leicht buggy.» Die Aufnahme, in Einzelbilder zerlegt (30 Bilder pro Sekunde), zeigt beim Wisch von «Lager» zurück zu «Rezepte»:

1. iOS schiebt «Lager» mit seiner eigenen Geste hinaus, dahinter liegt «Rezepte» abgedunkelt. Das ist die Zurück-Geste des Systems mit einer Momentaufnahme der Seite dahinter. Rettichs ADR-0091 ging am 13.11.2026 davon aus, dass eine installierte Web-App diese Geste nicht hat. Unter iOS 27 hat sie sie.
2. «Rezepte» steht, dann erscheint «Lager» für etwa zwei Bilder wieder und gleitet ein zweites Mal hinaus.

Ursache: React Router spielt bei einem Schritt zurück im Verlauf die View Transition des Hinwegs noch einmal ab (`appliedViewTransitions` in `react-router`), und Randen gab diesem Schritt die Bewegung `back`. In Randen tritt das oft auf: Jeder Bereich der Seitenleiste ist eine Hauptseite. Dort beginnt Randens eigene Randgeste nicht, und die Geste von iOS übernimmt.

## Entscheid

1. Randen bewegt eine Seite nur bei einem eigenen Schritt: Link, Knopf, `navigate(-1)` und die eigene Randgeste (`swipe`).
2. Ein Schritt im Verlauf, den das System macht (die Geste von iOS, die Zurück-Taste oder das Wischen im Browser, die Zurück-Geste von Android), bekommt `data-transition="none"`. Die alte Seite verschwindet sofort, die neue steht ohne Bewegung (`index.css`).
3. Die Regel steht in `apps/web/src/app/page-transition.ts`, die Tests in `page-transition.test.ts`.

## Folgen

- Nach der Geste von iOS läuft keine zweite Bewegung mehr. Am Computer wechselt die Seite beim Zurück-Knopf des Browsers ohne Bewegung, wie Browser es tun.
- Auf dem Gerät zu prüfen: Auf tieferen Seiten (zum Beispiel einem Artikel) beginnt weiter Randens eigene Randgeste. Hat iOS 27 auch dort seine Geste, begegnen sich zwei Gesten. Dann überlässt Randen das Zurückwischen ab iOS 27 dem System; das ist ein eigener Entscheid.
- Rettich hat dieselbe Logik. Diese Korrektur fliesst nicht ins öffentliche Rettich-Repo (CLAUDE.md, Arbeitsweise 7).

## Nachtrag vom 23.11.2026: Der Schritt zurück bekommt gar keine View Transition mehr

Alban, 23.11.2026, mit einer zweiten Bildschirmaufnahme: «Das Zurückwischen ruckelt noch, Rettich hat dieses Problem nicht.» In Einzelbildern (60 pro Sekunde) zeigen zwei Wische (von «Lager» und von «Menüplan» zurück zu «Erfassen») dasselbe Muster: Die Geste von iOS ist sauber, «Erfassen» steht. Etwa 0,4 Sekunden später erscheint die alte Seite für rund 50 ms noch einmal, dann wieder «Erfassen».

Der Entscheid oben verhinderte nur die zweite *Bewegung*. Der Router spielte die View Transition des Hinwegs weiter ab, nur ohne Animation. Dafür braucht React Router mehrere Runden: neuen Zustand vormerken, Effekt, `startViewTransition`, Aufnahme der alten Seite, Rendern in `startTransition`, Effekt. iOS hält seine Momentaufnahme nach der Geste nur kurz. Danach zeigt es den echten Bildschirm, und der zeigt noch die alte Seite, bis der Router fertig ist.

**Neu entschieden:**

1. Randen gibt React Router nie mehr die Option `viewTransition`. Damit merkt sich der Router keinen Weg und spielt beim Schritt zurück nichts nach. Eine alte Liste solcher Wege im `sessionStorage` (`remix-router-transitions`) löscht Randen beim Start.
2. Eigene Navigationen (Links, Knöpfe) startet `withPageTransitions` selbst mit `document.startViewTransition`. Darin rendert der Router mit `flushSync`. Dafür kommt `RouterProvider` aus `react-router/dom`. Die Bewegungen `forward`, `back` und `tab` bleiben, wie sie waren.
3. Ein Schritt im Verlauf, gleich woher, wechselt die Seite sofort und ohne View Transition: die Geste von iOS, die Zurück-Taste des Browsers, Randens eigene Randgeste und `navigate(-1)`. Nach Randens eigener Randgeste gleitet die neue Seite mit der Web Animations API kurz herein (`takeSwipeArrival` in `use-edge-swipe-back.ts`). Die Regeln `none` und `swipe` in `index.css` entfallen.
4. Tests: `page-transition.test.ts` prüft, dass der Router nie `viewTransition` bekommt. Der E2E-Test `e2e/back-step.spec.ts` zählt im echten Browser die View Transitions: eine beim Tippen auf einen Tab, keine weitere beim Schritt zurück. Beide Tests schlagen auf dem Code vor dem Nachtrag fehl (E2E: 2 statt 1).

**Folgen:** Ein Schritt zurück hat nie mehr eine Bewegung von Randen. Auf dem iPhone bewegt ihn die Geste des Systems, im Browser springt die Seite wie in jedem Browser. Ob die alte Seite auf dem iPhone nicht mehr aufblitzt, kann nur ein Gerät bestätigen (TD-11). Die Lektion steht als L-25 im Lernbuch.

