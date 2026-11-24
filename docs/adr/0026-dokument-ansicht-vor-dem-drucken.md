# ADR-0026: Dokument-Ansicht vor dem Drucken

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Wunsch vom 23.11.2026 (W2: «Drucken» zeigt zuerst das Dokument in der App, im Stil von Randen, dann drucken, sichern oder teilen; Albans Wortlaut im Masterplan, Abschnitt 0.2). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md), die Kürzel TD in [`../schulden.md`](../schulden.md).
- **Übernimmt:** aus Rettich die Dokument-Ansicht (`ReportViewPage.tsx`, `render-pdf.ts`, `current-report.ts`; Rettich-ADR-0030, Nachtrag vom 7.11.2026) und Teile des PDF-Kits (`pdf-kit.ts`, `receipt-pdf.ts`), angepasst an Randen. Nichts fliesst zurück (CLAUDE.md, Arbeitsweise 7).
- **Ergänzt:** [ADR-0019](0019-drucken-und-sichern-ueber-pdf-und-teilen.md) (ersetzt es nicht), [ADR-0002](0002-tech-stack-and-tooling.md) (eine zweite PDF-Bibliothek, nur zum Anzeigen), [ADR-0013](0013-iphone-ipad-web.md) (Drucken auf iPhone, iPad und am Computer)
- **Betrifft:** [ADR-0006](0006-data-stays-on-the-device.md) (Punkt 4: was hinausgeht, löst die Person aus), [ADR-0010](0010-du-in-a-business-product.md) (Anrede auf Papier für Dritte), [ADR-0021](0021-zurueck-durch-das-system-ohne-zweite-bewegung.md) (Rückweg), [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Kern, Adresse `/document`), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md) (Monatsblatt), [ADR-0027](0027-kuechenmonitor-und-bons-auf-einem-geraet.md) (Tagesliste der Bons), [ADR-0029](0029-kasse-und-belege.md) (Tagesabschluss, Monatspaket), [ADR-0032](0032-erkennung-auf-dem-geraet.md) (pdf.js liest auch den Text von Belegen)
- **Löst:** K-06, K-07, K-40, K-45; beantwortet den offenen Punkt 1 von ADR-0019 (E-07); entlastet TD-60 und TD-62
- **Gebaut in:** noch nicht. AP-15, im Masterplan gleich nach dem Küchenmonitor (AP-13), weil jedes spätere Papier darauf baut.

## Kontext

Alban will, dass «Drucken» nicht sofort das Teilen-Menü öffnet, sondern zuerst das Dokument in der App zeigt, im Stil von Randen, wie Rettich seine Auszüge zeigt (W2). Rettich hat dafür eine eigene Seite: Ein Tipp erstellt das PDF, die Seite zeichnet es mit pdf.js auf dem Gerät als Blätter, und oben stehen «Zurück» und «Teilen». Die Datei liegt nur im Arbeitsspeicher; nach einem Neuladen sagt die Seite ruhig, dass der Auszug nicht mehr offen ist.

So druckt Randen heute (ADR-0019):

- **Ein Knopf für alles:** `PrintButton` (`apps/web/src/ui/PrintButton.tsx:58-92`) und `usePrintAction` (`apps/web/src/ui/print.ts:57-148`). Jede Druckseite übergibt ihr PDF (`pdf={{ buildPdf, fileName }}`); ohne PDF gibt es keinen Druckknopf (TD-56 erledigt).
- **Im Browser** ruft der Tipp `window.print()` (`print.ts:104-106`). Gedruckt wird die Seite selbst, mit den `print:`-Klassen, nicht das PDF.
- **In der installierten iOS-App** baut die Seite ihr PDF schon beim Öffnen (`print.ts:66-89`) und gibt es im Tipp ins Teilen-Menü (`print.ts:107-121`). `window.print()` tut dort nichts ([WebKit-Fehler 327504](https://bugs.webkit.org/show_bug.cgi?id=327504), offen; laut Kommentar vom 19.10.2026 liegt die Ursache ausserhalb von WebKit, gelesen am 23.11.2026).
- **Elf PDF-Bauer:** Rezeptkarte (`recipes/cook-pdf.ts`), Bericht der Selbstkontrolle (`haccp/report-pdf.ts`), Allergenliste (`menu/allergens-pdf.ts`), Speisekarte für Gäste (`menu/guest-pdf.ts`), Etikett der Produktion mit 80 mm (`production/label-pdf.ts`), Menüplan (`production/plan-pdf.ts`), Rundgang (`areas/tour-pdf.ts`), Monatsbericht (`numbers/report-pdf.ts`), Journal (`stock/journal-pdf.ts`), Zählblatt (`stock/count-pdf.ts`), Bestellung (`purchasing/order-pdf.ts`), alle unter `apps/web/src/features/`.
- **Das Kit** `apps/web/src/ui/pdf/` (`kit.ts`, 623 Zeilen; `create.ts`) zeichnet A4 hoch, Helvetica, Titel in Traube, Linie in Rotwein, Tabellen mit Haarlinien ([`../design.md`](../design.md), Abschnitt «Druck», Zeile 118). Ihm fehlen Rettichs Gestaltungsteile: Karten mit Schatten, Chips, Ringe, gestrichelte und doppelte Linien, der Quittungsstreifen und die Schrift Courier.

Widersprüche aus dem Abgleich:

- **K-06:** Der Weg «Tipp → Teilen-Menü» steht fest in ADR-0019 (Punkt 4), AGENTS.md, [`../regeln.md`](../regeln.md) (Zeile 155) und design.md (Abschnitt «Druck»). W2 will einen Schritt davor.
- **K-07:** Rettichs Bericht hat einen farbigen Seitengrund und eine dunkle Karte, seine Quittung einen Strichcode als Zierde. Farbige Flächen kosten Toner. Ein Strichcode auf einem Papier für die Kontrolle oder die Treuhand kann wie ein echter Code wirken.
- **K-40:** ADR-0002 sieht für den Browser keine PDF-Bibliothek vor (Zeile 25 und 33), ADR-0019 nur jsPDF als Ausnahme. Zum Anzeigen braucht es eine zweite.
- **K-45:** Monatsblatt, Lohn-Export und Bericht für die Kontrolle lesen Dritte. Ein «du» darauf liest sich falsch; ADR-0010 lässt Texte für Dritte niemanden ansprechen.
- **TD-60:** Der Rundgang zeichnet bei jedem Öffnen der Seite alle Fotos für sein PDF, auch wenn niemand druckt. **TD-62:** Scheitert die Abfrage einer Druckseite, dreht der Knopf in der installierten App ohne Ende.
- **Offen seit ADR-0019:** ob auch der Computer das PDF druckt statt der Druckansicht, damit jedes Gerät dasselbe Papier druckt.

## Entscheid

### 1. Ein Weg für alle Druckknöpfe

- `PrintButton` und `usePrintAction` behalten Namen und Pflicht (`pdf` mit `buildPdf` und `fileName`). Der Knopf heisst weiter «Drucken».
- **Ein Tipp** zeigt den Knopf als `busy`, erstellt das PDF auf dem Gerät mit jsPDF (ADR-0019, Punkt 5), legt es in den Arbeitsspeicher und öffnet die Dokument-Ansicht. Für das Navigieren braucht es keine Nutzeraktivierung; darum darf das PDF nach dem Tipp entstehen.
- **Kein Vorbauen mehr:** Keine Seite baut ihr PDF beim Öffnen. Der Rundgang zeichnet seine Fotos erst nach dem Tipp (entlastet TD-60).
- **Solange die Daten laden**, ist der Knopf ausgegraut (`disabled`), nicht drehend. Er dreht nur nach dem Tipp, bis das PDF steht. Scheitert das Erstellen, sagt ein ruhiger Hinweis «Das PDF liess sich nicht erstellen.» mit «Noch einmal» (entlastet TD-62).
- **Drucken auf Adresse** (`?drucken=1` in der Gästeansicht, `?print=1` beim Etikett nach der Produktion): Die Seite entfernt den Parameter (ersetzt den Eintrag im Verlauf), erstellt das PDF und öffnet die Ansicht. Ein Schritt zurück führt auf die Seite ohne Parameter und löst nichts erneut aus. Der heutige Hinweis mit Knopf in der installierten iOS-App entfällt.
- Teilen, Drucken und Sichern geschehen erst in der Ansicht, mit einem zweiten Tipp. Die Datei ist dann fertig; die Regel zur Aktivierung des Teilen-Menüs aus ADR-0019 (Kontext) ist damit immer erfüllt.

### 2. Die Seite «Dokument»

- **Adresse** `/document` (ADR-0022). Eine Seite ohne Seitenleiste und Tab-Leiste, mit eigenem Kopf, wie die Vorschau einer Datei unter iOS. Die Herkunft steht in der Adresse (`/document?from=/stock/journal`); erlaubt sind nur Pfade der App, die mit genau einem `/` beginnen.
- **Kopf:** links «‹» mit dem Namen der Herkunft («‹ Journal»), mindestens 44 px; rechts das Symbol «Teilen» mit `aria-label`, daneben «Drucken» und «Sichern» (Punkt 3). Darunter der Name des Dokuments als `h1` mit Zeitraum und eine Statuszeile (`role="status"`): «Dokument wird geöffnet …» oder der Fehler.
- **Blätter:** jede Seite als weisses Blatt mit Schatten auf dem Kork-Grund der App, darunter «Seite 1 von 3». Die Blätter sind höchstens etwa 800 px breit und werden in dieser Breite gezeichnet. Sie bleiben hell, auch im Dunkelmodus, weil sie Papier zeigen (ADR-0019).
- **Zeichnen beim Sichtbarwerden:** Ein Blatt wird erst gezeichnet, wenn es in den sichtbaren Bereich kommt. Das Bild entsteht mit `canvas.toBlob` als Objekt-Adresse; beim Verlassen gibt die Seite alle Adressen frei und setzt jedes Canvas nach dem Zeichnen auf 0 × 0, weil iOS den Speicher aller Canvas begrenzt.
- **Zoom:** Ein Tipp auf ein Blatt öffnet es gross im `PhotoViewer` (`apps/web/src/ui/PhotoViewer.tsx`), gezeichnet mit zwei- bis dreifacher Auflösung.
- **Barrierefreiheit:** Jedes Blatt hat den Alt-Text «Seite 1 von 3». Lesbar ist der Inhalt auf der Herkunftsseite; die Ansicht sagt das in einem Satz («Den Inhalt liest du auch auf der Seite Journal.»), und «‹ Journal» führt dorthin. Beim Öffnen liegt der Fokus auf dem Titel.
- **Fehler beim Zeichnen:** «Das Dokument lässt sich hier nicht anzeigen. Über «Teilen» kannst du es trotzdem öffnen.»

### 3. Drucken, Sichern und Teilen je Gerät

| Gerät | Drucken | Sichern | Teilen |
| --- | --- | --- | --- |
| Installierte App auf iPhone und iPad | im Teilen-Menü («Drucken») | im Teilen-Menü («In Dateien sichern») | Teilen-Menü mit der Datei (`shareOrDownload`, ADR-0019) |
| Browser am Computer, Safari-Tab auf iPhone und iPad | öffnet das PDF in der PDF-Ansicht des Browsers in einem neuen Tab (Blob-Adresse); diese druckt es | lädt die Datei herunter (`downloadFile`) | Teilen-Menü, wo `canShareFiles` es erlaubt; sonst kein Symbol |

- **In der installierten iOS-App** stehen nur «‹ Zurück» und «Teilen» im Kopf, darunter der Satz «Drucken und In Dateien sichern findest du unter Teilen.» `window.print()` schweigt dort, und ein Download öffnet nur eine Vorschau (ADR-0019, Kontext).
- **Jedes Gerät druckt dasselbe PDF** (E-07, Empfehlung (a)). Der Computer druckt nicht mehr die Druckansicht der Seite. Das beantwortet ADR-0019, «Nicht entschieden», Punkt 1.
- **Rückfall:** Lässt der Browser das PDF nicht im neuen Tab öffnen (Popup-Sperre, CSP der Blob-Adresse), sichert «Drucken» die Datei und sagt: «Öffne die Datei und drucke sie von dort.» Ob der neue Tab in Chrome, Safari und Firefox unter Randens CSP öffnet, prüft AP-15.
- Die Blob-Adresse für den neuen Tab bleibt gültig, bis die Person die Ansicht verlässt.
- **Druckansichten mit `print:`-Klassen** bleiben, bis alle Druckseiten durch die Ansicht laufen. Danach räumt ein eigener PR sie weg; bis dahin steht das als Schuld in `schulden.md`.

### 4. pdf.js zeichnet auf dem Gerät

- **Bibliothek:** `pdfjs-dist` (Apache-2.0, erlaubt nach `scripts/check-licenses.mjs`), die Version, die Rettich nutzt (6.5.438 am 23.11.2026), oder eine neuere beim Bau.
- **Laden:** erst wenn die Ansicht öffnet (dynamischer Import). Der Worker kommt von der eigenen Herkunft; `worker-src 'self'` in `apps/web/public/_headers` (Zeile 5) erlaubt das.
- **Offline:** Bibliothek und Worker liegen im Vorab-Cache (`globPatterns` mit `mjs`, `apps/web/vite.config.ts:44`). Auf npm sind sie ungepackt 463 KB und 1242 KB gross; die Grösse im Build misst AP-15 wie ADR-0019 in seinen Folgen.
- **Ohne `eval` und ohne WebAssembly:** `getDocument` bekommt `isEvalSupported: false`. Die PDFs von jsPDF enthalten nur DeviceRGB, JPEG und Standardschriften; die WebAssembly-Teile von pdf.js (JPEG 2000, JBIG2, Farbprofile, JavaScript in PDFs) braucht es dafür nicht, und sie werden nicht ausgeliefert. Braucht pdf.js Schriftdaten für die Standardschriften, kommen sie selbst gehostet. `script-src 'self'` bleibt; über `'wasm-unsafe-eval'` entscheidet ADR-0032 getrennt (E-17).
- **Eine Bibliothek für zwei Zwecke:** pdf.js zeigt hier Randens PDFs und liest in AP-9 den Text von PDF-Belegen (ADR-0032).
- **ADR-0002** bekommt damit zwei PDF-Bibliotheken: jsPDF schreibt, pdf.js zeigt.

### 5. Das Dokument liegt nur im Arbeitsspeicher

- Eine Variable im Modul hält `{ file, title, from }`, wie Rettichs `current-report.ts`. Nichts kommt in IndexedDB, in den Cache oder in `localStorage`. Das ist wichtig für Papiere mit Personendaten (Monatsblatt, Lohn-Export).
- **Nach einem Neuladen** oder wenn jemand `/document` direkt öffnet: «Dieses Dokument ist nicht mehr offen. Erstell es auf der Seite neu.» mit einem Link zur Herkunft aus der Adresse, sonst zu «Heute».
- Was die Person teilt, sichert oder druckt, liegt danach dort, wo sie es hinbringt (ADR-0006, Punkt 4).

### 6. Fester Rückweg (ADR-0021)

- Die Ansicht ist ein eigener Eintrag im Verlauf. Das Öffnen ist ein eigener Schritt der App und bekommt die Bewegung `forward`.
- «‹ Journal» ist ein Schritt zurück im Verlauf (`navigate(-1)`), wenn die Person von der Herkunftsseite kam. Nach dem Nachtrag vom 23.11.2026 zu ADR-0021 bekommt er keine View Transition; die Zurück-Geste von iOS führt ebenso zurück, ohne zweite Bewegung.
- Ohne Verlauf (Neuladen, direkter Aufruf) führt «‹» zur Herkunft aus der Adresse und ersetzt dabei den Eintrag, sonst zu «Heute».
- Teilen, Drucken und Sichern verlassen die Ansicht nicht.

### 7. Drei Stile im PDF-Kit (E-06)

| Stil | Kennung | Für | Gestalt |
| --- | --- | --- | --- |
| «Übersicht» | `overview` | Monatsbericht, Übersicht des Monatspakets (ADR-0029), Personal- und Warenkosten (AP-10) | A4 hoch auf hellem Papier ohne farbigen Grund. Kopf mit Betrieb und Zeitraum. Die Leitzahl in einer Karte in Rotwein hell (`wine-50`), nicht als dunkle Traube-Fläche. Darunter Kacheln gleicher Grösse mit feinem Rand, Diagramme aus dem Kit und «Was auffällt» in ruhigen Sätzen, die nur aus den Daten kommen |
| «Streifen» | `slip` | Tagesabschluss (ADR-0029), Stempel-Beleg einer Schicht (ADR-0023), Verteilung des Trinkgelds (AP-6) | 80 mm breit und so lang wie der Inhalt (`createPdf` mit `format`, wie das Etikett). Courier aus jsPDF, es wird keine Schrift geladen. Gestrichelte und doppelte Linien, die Summe gross. Kein Strichcode. Er heisst nie «Quittung» |
| «Formular» | `form` | Bericht der Selbstkontrolle für die Kontrolle, Monatsblatt zum Unterschreiben (ADR-0023), Lohn-Export (AP-6), Allergenliste, Zählblatt, Journal, Bestellung | der heutige Stil (design.md, Zeile 118): A4, Helvetica, Titel in Traube, Linie in Rotwein, Tabellen mit Haarlinien; dazu Zeilen für Unterschriften |

- **Bausteine aus Rettich** ins Kit, getrennt in `ui/pdf/overview.ts` und `ui/pdf/slip.ts`, damit `kit.ts` überschaubar bleibt: Kachel, Chip mit den Tönen der App, Ring, gestapelter Balken, gestrichelte und doppelte Linie, Streifen, die Schrift Courier. Jeder Text läuft über `pdfText` (`kit.ts:77-138`), auch in Courier.
- **Die elf PDFs von heute** behalten ihren Inhalt. Ihr Aussehen ist der Stil «Formular». In AP-15 wechselt nur der Monatsbericht zur «Übersicht». Die Speisekarte für Gäste und das Etikett behalten ihre eigene Form, weil sie Gäste lesen und Pflichtangaben tragen.
- **Neutrale Sprache im «Formular»** (K-45): kein «du», «dein», «ihr» oder «Sie». Beispiele: «Unterschrift Mitarbeiter:in», «Unterschrift Betrieb», «Ort und Datum», «Erfasst am». Ein Test prüft die Texte der Formular-Bauer auf diese Wörter. «Übersicht» und «Streifen» liest der Betrieb selbst; dort gilt «du» wie in der App. Ausnahme: Alles im Monatspaket (Übersicht, `LIESMICH.txt`, Spaltennamen der CSV) liest die Treuhand und schreibt neutral wie «Formular»; der Test der neutralen Sprache prüft auch diese Bauer.
- **Der Stil ist eine Wahl je Dokument,** keine Einstellung der Person.

### 8. Vorschaubilder und Tests

- **Vorschaubilder für Alban** (CLAUDE.md, Arbeitsweise 3): `pnpm preview:shots` tippt auf der Herkunftsseite «Drucken» und nimmt die Ansicht auf. Dazu legt ein Test je Stil ein PDF als Datei ab, damit Alban das Papier selbst sieht.
- **Tests:** Jede Druckseite öffnet die Ansicht (E2E); pdf.js zeichnet unter der CSP aus `_headers` ohne Meldung einer Verletzung; ein Schritt zurück aus der Ansicht startet keine View Transition (wie `e2e/back-step.spec.ts`); nach einem Neuladen erscheint der ruhige Satz; der Test der neutralen Sprache.
- **Auf einem Gerät** (TD-40): In der installierten iPhone-App führt «Teilen» zu «Drucken»; ein langes Papier (Monatsblatt mit 31 Tagen) zeichnet ohne Abbruch.

## Folgen

- **ADR-0019 bleibt** mit jsPDF, `share-file.ts`, den Regeln des Teilen-Menüs, der Erkennung der installierten App und der Regel «jede Druckseite hat ein PDF». Anders wird Punkt 4: Das PDF entsteht nach dem Tipp, und auch der Browser druckt das PDF. Offen bleibt dort Punkt 2 (zurück zum Druckdialog, wenn der Fehler 327504 behoben ist); mit der Ansicht ist er weniger dringend.
- **ADR-0002** (Zeile «Druck»), **ADR-0013** (Punkt 3), **AGENTS.md**, **regeln.md** (Zeile 155) und **design.md** (Abschnitt «Druck») ziehen in AP-15 nach.
- **Nebenwirkungen:** SE-07 beschreibt den Weg über die Ansicht. Öffnet die Ansicht das PDF mit `window.open`, bekommt diese Art eine eigene Zeile; heute steht sie unter «Kennt der Test, kommt heute nicht vor». Neue Speicher entstehen nicht.
- **Ein Tipp mehr am Computer:** erst «Drucken» auf der Seite, dann «Drucken» in der Ansicht. Dafür sieht die Person vorher, was auf das Papier kommt.
- **Vorab-Cache** wächst um pdf.js und seinen Worker; gemessen in AP-15.
- **Jedes neue Papier** nimmt denselben Weg: Monatsblatt (ADR-0023), Tagesabschluss und Monatspaket (ADR-0029), Tagesliste der Bons (ADR-0027), Dienstplan (AP-4).
- **Rettich** bleibt, wie es ist.

## Alternativen

- **Direkt teilen wie heute** (ADR-0019): verworfen, W2.
- **PDF in einem `<iframe>` oder `<embed>`:** verworfen. Die CSP erlaubt keine Blob-Adresse als Rahmen (`default-src 'self'`, `object-src 'none'`), und iOS zeigt in einem Rahmen oft nur die erste Seite eines PDF (nicht geprüft).
- **Die Seite als HTML statt als PDF zeigen:** verworfen. Die Person sähe nicht das Papier, das hinausgeht, und iPhone und Computer druckten Verschiedenes.
- **Am Computer `window.print()` mit den gezeichneten Blättern:** verworfen als Standard. Es druckt Bilder statt Schrift und braucht dafür eine hohe Auflösung. Die PDF-Ansicht des Browsers druckt scharf.
- **Stil nur in der Ansicht, Papier überall nüchtern** (E-06 (b)): nicht empfohlen. Monatsbericht und Tagesabschluss sähen anders aus, als Alban es von Rettich kennt.
- **Dunkle Karte und farbiger Grund wie in Rettich:** verworfen. Sie kosten Toner; die eine dunkle Karte gehört auf den Bildschirm (design.md, Zeile 61).
- **Strichcode im Streifen:** verworfen. Auf einem Papier für die Treuhand wirkte er wie ein echter Code.
- **Das Dokument im Speicher des Geräts behalten,** damit es ein Neuladen übersteht: verworfen. Monatsblatt und Lohn-Export blieben mit Personendaten liegen; neu erstellen geht schnell.

## Annahmen

- Der Knopf heisst weiter «Drucken», nicht «Ansehen». Albans Wort in W2 ist «Drucken».
- Die Ansicht läuft ohne Leisten; die Herkunft steht als `from` in der Adresse.
- Der heutige Stil ist «Formular»; in AP-15 wechselt nur der Monatsbericht zur «Übersicht».
- pdf.js braucht für PDFs aus jsPDF kein WebAssembly. Das ist aus dem Aufbau der Dateien abgeleitet und nicht gemessen.
- Die PDF-Ansicht der Browser am Computer öffnet eine Blob-Adresse unter Randens CSP. Nicht geprüft.
- Die Grössen von pdf.js stammen aus der Abhängigkeit von Rettich, nicht aus einem Build von Randen.

## Offen

- E-06 (Stil der Dokumente) und E-07 (Drucken am Computer) entscheidet Alban; dieser Entwurf folgt der Empfehlung (a).
- Ob die installierte iOS-App wieder den Druckdialog nutzt, sobald der Fehler 327504 behoben ist (ADR-0019, «Nicht entschieden», Punkt 2).
- Auf einem Gerät zu prüfen (TD-40): Teilen zu «Drucken» in der installierten App, Speicher beim Zeichnen langer Papiere, Druck eines Streifens von 80 mm über AirPrint.
