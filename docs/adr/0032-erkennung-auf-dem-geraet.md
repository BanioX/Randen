# ADR-0032: Erkennung auf dem Gerät: WebAssembly, Texterkennung, Codes und Sprache

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Auftrag vom 23.11.2026 (Abschnitt 0: Sprachmodelle oder fremde KI-Dienste NEIN, nur Verfahren, die auf dem Gerät laufen; AP-9 «Schnell erfassen») und seinen Wünschen vom 23.11.2026 (W8: Belege per Foto erfassen; W13: Geräte per QR-Code koppeln). Die CSP ändert den Wortlaut einer harten Regel; darüber entscheidet Alban (E-17). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Übernimmt:** aus Rettich das Lesen von Codes (Rettich-ADR-0014: `barcode-detector`, `zxing-wasm`, Kamera nach Tipp mit Rückfall) und das Lesen von Belegen (Rettich-ADR-0027 und -0028: tesseract.js, pdf.js, `read-image.ts`, `read-pdf.ts`, `ocr-language.ts`), angepasst an Randen. Nichts fliesst zurück (CLAUDE.md, Arbeitsweise 7).
- **Ergänzt:** [ADR-0002](0002-tech-stack-and-tooling.md) (neue Abhängigkeiten, erst bei Bedarf geladen), [ADR-0006](0006-data-stays-on-the-device.md) (CSP mit WebAssembly, weiter nur eigene Herkunft), [ADR-0011](0011-no-partner-integrations.md) (Modelle, die erkennen, ja; Modelle, die Text erzeugen, nein)
- **Betrifft:** [ADR-0026](0026-dokument-ansicht-vor-dem-drucken.md) (dieselbe Bibliothek pdf.js), [ADR-0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) (QR-Code der Kopplung lesen), [ADR-0029](0029-kasse-und-belege.md) (Belege lesen, kein Rohtext), [ADR-0031](0031-betriebsarten-saison-und-standplaetze.md) (Stand ohne WLAN)
- **Löst:** K-12, K-13, K-48
- **Gebaut in:** noch nicht. AP-9 «Schnell erfassen», nach E-17. Den Leser für QR-Codes bringt AP-19 mit, wenn die Kopplung vor AP-9 kommt (Masterplan, Abschnitt 5).

## Kontext

W8 verlangt, dass Belege per Foto erfasst werden statt getippt, und W13 koppelt Geräte mit QR-Codes. Der Auftrag (AP-9) nennt Texterkennung, PDF-Text, Barcode und QR-Rechnung, und Spracheingabe nur, wenn sie auf dem Gerät läuft.

Was heute gilt und was die Recherche vom 23.11.2026 ergab:

- **CSP:** Randen erlaubt `script-src 'self'` (`apps/web/public/_headers:5`); ein Test hält genau diesen Wert fest (`apps/web/src/security.test.ts:52`). CLAUDE.md sagt in den harten Regeln: «Die CSP erlaubt nur `'self'`.» Ohne `'wasm-unsafe-eval'` blockiert eine CSP das Kompilieren von WebAssembly ([MDN, «CSP: script-src»](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src)). Der Zusatz erlaubt nur das, kein `eval` und keine fremde Herkunft. Rettich hat `script-src 'self' 'wasm-unsafe-eval'`.
- **Rechte des Browsers:** `Permissions-Policy: camera=(self), microphone=()` (`apps/web/public/_headers:9`, Test `security.test.ts:90-93`). Die Kamera ist für Randen selbst erlaubt, das Mikrofon für alle gesperrt.
- **Kamerabild in der App:** `getUserMedia` kennt der Test der Nebenwirkungen, es kommt aber nicht vor ([`../nebenwirkungen.md`](../nebenwirkungen.md), Liste der nicht genutzten Schnittstellen). Fotos laufen heute über die Kamera-App des Geräts oder die Dateiauswahl (SE-06).
- **Texterkennung:** tesseract.js 7.0.0 und tesseract.js-core 7.0.0 (Apache-2.0). Die Engine ist rund 3,8 MB gross, WebAssembly in JavaScript eingebettet; je Gerät lädt eine von zwei Fassungen (mit oder ohne SIMD). Das deutsche Modell `deu` («best_int») ist gepackt 1302 KB gross (npm-Register, 23.11.2026). Rettich lädt Worker, Engine und Modell aus der eigenen Herkunft (`langPath: /ocr`) und setzt `workerBlobURL: false`, weil die CSP sonst `worker-src blob:` bräuchte. Die Engine ist nicht im Vorab-Cache und wird beim ersten Gebrauch gespeichert.
- **PDF-Text:** pdf.js (`pdfjs-dist` 6.5.438, Apache-2.0) liest den Text eines PDF mit Position (`getTextContent`). Randen bekommt pdf.js schon mit der Dokument-Ansicht (ADR-0026, AP-15), dort ohne `eval` und ohne die WebAssembly-Teile.
- **Codes:** Safari auf iOS hat `BarcodeDetector` nicht ([caniuse](https://caniuse.com/mdn-api_barcodedetector), Suchauszug vom 23.11.2026). Rettich liest Codes mit dem Ponyfill `barcode-detector` 3.2.3 und `zxing-wasm` 3.1.6 (beide MIT, Leser `zxing_reader.wasm` 925 KB), exakt gepinnt, weil `barcode-detector` genau diese Version von `zxing-wasm` verlangt. Formate: EAN-13, EAN-8, UPC-A, UPC-E, QR und DataMatrix.
- **QR-Rechnung:** Der Swiss QR Code trägt Betrag, Währung, Zahlungsempfänger und Referenz in eigenen Zeilen. Rechnungen mit der Syntax `//S1` tragen zusätzlich Rechnungsnummer, Belegdatum, UID und MWST-Sätze. Nicht jede Rechnung trägt sie.
- **Spracherkennung in Safari:** Safari kennt `webkitSpeechRecognition` seit Version 14.5 auf iOS; WebKit schreibt, sie laufe «powered by the same speech engine as Siri» ([WebKit, Safari 14.1](https://webkit.org/blog/11648/new-webkit-features-in-safari-14-1/), 29.4.2021). Apple schreibt allgemein, dass bei Transkription in Apps «the audio data to be transcribed may be sent to Apple» ([Apple, «Siri, Dictation & Privacy»](https://www.apple.com/legal/privacy/data/en/ask-siri-dictation/), Stand 26.10.2026). Die genormte Option, die Erkennung auf dem Gerät zu erzwingen (`processLocally`), fehlt in Safari (MDN browser-compat-data, `api/SpeechRecognition.json`, gelesen 23.11.2026). Eine Aussage von Apple genau zur Web Speech API fand die Recherche nicht. Nach dem, was belegt ist, schickt sie das Audio an Apple und lässt sich nicht auf das Gerät zwingen.
- **Spracherkennung auf dem Gerät:** Whisper in WebAssembly nennt der Auftrag als Alternative. Grösse, Zeit und Speicher auf einem iPhone sind nicht gemessen.
- **Diktieren über die Tastatur** ist eine Funktion des Systems, nicht von Randen; Randen ruft dafür nichts auf. Rettich hält es ebenso (Rettich-ADR-0072, Punkt 4).

Widersprüche aus dem Abgleich:

- **K-12:** Texterkennung, Codes und Spracheingabe brauchen WebAssembly. CLAUDE.md und der Test erlauben in `script-src` nur `'self'`.
- **K-13:** Spracheingabe wäre bequem in der Küche. Die Spracherkennung von Safari schickt das Audio vom Gerät; der Auftrag verbietet fremde KI-Dienste, und `microphone=()` sperrt das Mikrofon.
- **K-48:** Ein Barcode oder QR-Code liest sich am schnellsten mit einem Kamerabild in der App. Das ist eine neue Nebenwirkung, und CLAUDE.md verlangt die Kamera nur nach einer Nutzeraktion, mit Rückfall.

## Entscheid

### 1. WebAssembly nur aus der eigenen Herkunft (nach E-17)

- Nach Albans JA zu E-17 lautet die Direktive `script-src 'self' 'wasm-unsafe-eval'`. Alle anderen Direktiven bleiben, wie sie sind: `connect-src 'self'`, `worker-src 'self'` (kein `blob:`), keine fremde Herkunft.
- Der Test in `security.test.ts` prüft danach genau diese zwei Werte und weiter, dass keine Direktive eine fremde Herkunft, `'unsafe-eval'` oder `'unsafe-inline'` enthält.
- Die harte Regel in CLAUDE.md lautet danach: «Die CSP erlaubt nur die eigene Herkunft.»
- **Ohne JA zu E-17** baut AP-9 nur, was ohne WebAssembly geht: PDF-Text mit pdf.js, Eintippen und Import aus CSV. Fotos von Belegen werden aufbewahrt, aber nicht gelesen. QR-Codes für die Kopplung liest dann ein Leser in reinem JavaScript (ADR-0028, Punkt 7).

### 2. Selbst gehostet, erst bei der ersten Nutzung geladen

- Engine, Modell, Worker und Leser liegen in der eigenen Herkunft, wie jede andere Datei der App. Kein CDN, kein fremder Dienst.
- Sie liegen nicht im Vorab-Cache. Die App lädt sie beim ersten Gebrauch und behält sie im Cache des Service Workers (SE-04); danach geht die Erkennung ohne Netz.
- Vor dem ersten Laden nennt Randen die Grösse und dass es danach ohne Netz geht, zum Beispiel «Die Texterkennung lädt einmal etwa 5 MB. Danach geht sie ohne Netz.»; die Zahl misst AP-9. Ohne Netz und noch nicht geladen sagt Randen das und bietet Eintippen an. Am Stand ohne WLAN lädt die Person die Texterkennung vorher zu Hause (ADR-0031).
- Was das Gerät verlässt: nichts. Bild, Text und Audio bleiben auf dem Gerät.

### 3. Texterkennung und PDF-Text

- **Fotos** von Belegen und Lieferscheinen liest tesseract.js mit dem deutschen Modell, aufbereitet auf dem Gerät (aufrichten, vergrössern, Grenze für die Bildgrösse auf dem iPhone), wie in Rettich `read-image.ts`. Die Fassung zum Aufbewahren des Belegs ist eine eigene (ADR-0029).
- **PDF** liest pdf.js über `getTextContent`, mit `isEvalSupported: false`. Ein PDF ohne Text sagt Randen so und bietet ein Foto an.
- **QR-Rechnung zuerst:** Trägt ein Beleg eine QR-Rechnung, liest Randen Betrag, Empfänger und Referenz und, wo vorhanden, die Angaben nach `//S1` aus dem Code; den Rest aus dem Text. Das Zerlegen ist reines TypeScript im Kern.
- **Der Mensch prüft:** Jede erkannte Zahl erscheint als Vorschlag in den Feldern. Gebucht wird erst, wenn die Person übernimmt; dieselben Befehle wie beim Eintippen (ADR-0005, ADR-0029). Lesefehler korrigiert Randen nur bei Fotos, nie bei PDF (Rettich-ADR-0027). Erkennung setzt Allergene nie.
- **Kein Rohtext:** Den erkannten Text speichert Randen nicht, nur die geprüften Felder (ADR-0029).

### 4. Codes: Barcode, QR-Rechnung und QR-Kopplung

- Ein Leser für alle Codes: `barcode-detector` (Ponyfill) mit `zxing-wasm`, exakt gepinnt und nur zusammen erneuert. `zxing_reader.wasm` kommt aus dem eigenen Build und lädt erst bei Bedarf.
- Gelesen werden EAN und UPC am Artikel, GS1-Codes mit Charge und Verbrauchsdatum (passend zu Wareneingang und Rückverfolgbarkeit), die QR-Rechnung und der QR-Code der Kopplung (ADR-0028).
- Bringt AP-19 den Leser vor AP-9, nutzt AP-9 denselben.

### 5. Kamera nur nach Tipp, immer mit Rückfall

- Das Kamerabild (`getUserMedia`) startet nur nach einem Tipp auf «Code lesen» oder «QR-Code lesen», mit der Rückkamera. Es endet, sobald der Code gelesen ist oder die Person die Seite verlässt. Kein Bild wird gespeichert, keines verlässt das Gerät.
- **Rückfall, immer sichtbar:** ein Foto über die Kamera-App oder aus Dateien (SE-06), das Randen auf dem Gerät liest, und die Nummer eintippen. Eigene Hinweise für eine blockierte und für eine fehlende Kamera, wie in Rettich.
- `camera=(self)` bleibt. In [`../nebenwirkungen.md`](../nebenwirkungen.md) kommt eine Zeile für `getUserMedia` mit «nein» (nichts verlässt das Gerät) und dem Ort im Code; der Satz «Die Kamera läuft heute über die Kamera-App» wird nachgeführt.

### 6. Sprache: nur auf dem Gerät, erst nach Messung und Entscheid

- **Die Web Speech API ist ausgeschlossen.** Safari schickt das Audio nach allem, was belegt ist, an Apple, und lässt sich nicht auf das Gerät zwingen. Das ist ein fremder Dienst (Abschnitt 0 des Auftrags, ADR-0006).
- **Spracheingabe auf dem Gerät** (Whisper in WebAssembly) kommt nur nach einer Messung auf einem iPhone (Grösse des Downloads, Zeit für einen Satz, Speicher, Akku) und nach Albans Entscheid (E-20).
- **Bis dahin bleibt `microphone=()`.** Der Test `security.test.ts` hält es fest. Erst mit einem JA zu E-20 kommen `microphone=(self)`, eine Zeile in `nebenwirkungen.md`, das Mikrofon nur nach Tipp, Audio nur im Arbeitsspeicher und nie gespeichert.

### 7. Erkennen ja, Text erzeugen nein

- Modelle, die erkennen (Text in einem Bild, Codes, Sprache in Text), laufen auf dem Gerät. Sie sind kein «fremder KI-Dienst» im Sinn von Abschnitt 0 des Auftrags, solange sie auf dem Gerät laufen und nichts senden.
- Modelle, die Text erzeugen (Sprachmodelle), bleiben NEIN, auch auf dem Gerät, bis Alban zur KI JA sagt (AP-25). Das präzisiert ADR-0011, Absatz zum Menüvorschlag.

### 8. Abhängigkeiten

- `tesseract.js`, `tesseract.js-core` (Apache-2.0), das Modell `deu` (Paket MIT, Modell Apache-2.0 laut Rettich-ADR-0028), `barcode-detector`, `zxing-wasm` (MIT). `pdfjs-dist` (Apache-2.0) kommt schon mit ADR-0026. `pnpm licenses:check` prüft jede davon.
- Alle werden nur in den Teilen geladen, die sie brauchen (dynamischer Import); die Startseite der App wird nicht grösser.

## Folgen

- Belege, Lieferscheine und QR-Rechnungen lesen sich ohne Tippen, auf dem Gerät und ohne Netz, sobald die Erkennung einmal geladen ist.
- Nach E-17 ändern sich `_headers`, `security.test.ts` und der Wortlaut der harten Regel in CLAUDE.md. Die CSP bleibt ohne fremde Herkunft.
- Neue Zeile für `getUserMedia` in `nebenwirkungen.md`; ein Test der Nebenwirkungen prüft, dass das Kamerabild nur im Code des Lesers vorkommt.
- Die Kamera steht im Kamerabild der App nur nach Tipp; Foto und Eintippen bleiben auf jeder Seite, die einen Code liest.
- Spracheingabe gibt es nicht, bis die Messung vorliegt und Alban entschieden hat. Diktieren über die Tastatur des Systems bleibt möglich und ist kein Teil von Randen.
- Grössere Downloads beim ersten Gebrauch (rund 4 MB Engine und das Modell für die Texterkennung, rund 1 MB für Codes; Werte aus Rettich). Die erste Installation bleibt so klein wie heute.

## Alternativen

- **Ohne WebAssembly bleiben** (E-17, Antwort b): keine Texterkennung, keine Codes ausser über einen Leser in reinem JavaScript. Bleibt Albans Wahl; nicht empfohlen, weil W8 ohne Texterkennung Tipparbeit bleibt und nichts das Gerät verlässt.
- **Texterkennung über einen Dienst im Netz:** verworfen. Belege würden das Gerät verlassen (ADR-0006), und der Auftrag verbietet fremde Dienste.
- **Nur `BarcodeDetector` des Browsers:** verworfen. Safari auf iOS hat ihn nicht.
- **Web Speech API von Safari:** verworfen (Punkt 6).
- **Ein Sprachmodell, das Belege versteht:** verworfen. Abschnitt 0 des Auftrags (KI NEIN); bleibt AP-25 mit Albans JA.

## Annahmen

- Grössen und Versionen stammen aus Rettich und dem npm-Register vom 23.11.2026, in Randen nicht gemessen. AP-9 misst sie neu.
- pdf.js braucht für den Text eines PDF keine WebAssembly-Teile. Das ist aus Rettich und dem Aufbau von pdf.js geschlossen, nicht gemessen.
- Rettichs Leser ist für Bons aus dem Detailhandel gebaut. Lieferscheine und Rechnungen des Grosshandels brauchen einen neuen Leser (AP-9).
- Für Lieferscheine reicht zuerst das deutsche Modell.

## Offen

- E-17 (`'wasm-unsafe-eval'`) und E-20 (Spracheingabe) entscheidet Alban.
- Whisper auf einem iPhone: Grösse, Zeit, Speicher und Akku sind nicht gemessen.
- Zeit der Texterkennung für einen langen Bon (60 Zeilen) auf einem iPhone.
- Ob Betriebe in der Romandie oder im Tessin Modelle für Französisch und Italienisch brauchen.
- Ob Safari `BarcodeDetector` in einer späteren Version ohne Schalter anbietet; dann prüft AP-9, ob der Ponyfill bleibt.
