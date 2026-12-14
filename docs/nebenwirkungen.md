# Nebenwirkungen

Was Randen ausserhalb seiner selbst bewirkt: ans Netz senden, auf dem Gerät speichern, Funktionen des Geräts nutzen, etwas aus der App hinaustragen. Grundsatz ([ADR-0006](adr/0006-data-stays-on-the-device.md)): Betriebsdaten bleiben auf dem Gerät. Was es verlässt, löst die Person selbst aus, und es steht hier.

## So wird das Register geprüft

`apps/web/src/side-effects.test.ts` durchsucht den Code der App (`apps/web/src`, `apps/web/vite.config.ts`, `packages/core/src`; ohne Tests und ohne Kommentare) nach den Arten von Nebenwirkungen, die er kennt. Jede Art, die im Code vorkommt, muss in einer Zeile unten in der Spalte «Im Code» stehen, genau so geschrieben und in Backticks. Sonst schlägt der Test fehl.

- **Neue Art:** im selben PR eine Zeile mit der nächsten Kennung eintragen.
- **Spalte «Daten verlassen das Gerät?»** beginnt mit `ja` oder `nein`.
- **Spalte «Entscheid»** nennt das ADR, das die Zeile trägt.
- **Spalte «Seit»** ist ein Datum (`TT.MM.JJJJ`) oder `geplant`. Geplante Zeilen sind schon eingetragen, damit ein Modul sie nutzen kann, ohne das Register zu ändern; wer die Funktion baut, setzt das Datum.
- **Speicher-Schlüssel** (`randen:…`) stehen in Backticks in der Zeile ihres Speichers.

## Anfragen an einen Server: nur mit Entscheid von Alban

Die App spricht mit keinem Server. Diese Arten lässt der Test nie durch, auch nicht mit einer gewöhnlichen Zeile:

`fetch(` · `XMLHttpRequest` · `WebSocket` · `EventSource` · `sendBeacon`

Kommt eine davon in den Code, braucht ihre Zeile `ja` in «Daten verlassen das Gerät?» und in «Entscheid» den Wortlaut «Alban, TT.MM.JJJJ» mit dem ADR dazu. Vorher gilt: Alban fragen (CLAUDE.md, Arbeitsweise 4). Die Content-Security-Policy (`apps/web/public/_headers`, geprüft von `apps/web/src/security.test.ts`) erlaubt ohnehin nur die eigene Adresse, und die E2E-Tests brechen ab, sobald eine Anfrage sie verlässt.

## Netz

| Kennung | Nebenwirkung | Im Code | Wo | Daten verlassen das Gerät? | Entscheid | Seit |
| --- | --- | --- | --- | --- | --- | --- |
| SE-01 | Abruf der App-Dateien von der eigenen Adresse beim Öffnen und bei einer neuen Version. Der Host sieht dabei wie jede Website die IP-Adresse und den Browser; Randen wertet nichts aus | – (macht der Browser) | `apps/web/public/_headers` | nein, keine Betriebsdaten | ADR-0006 | 14.11.2026 |

## Gerätespeicher

| Kennung | Nebenwirkung | Im Code | Wo | Daten verlassen das Gerät? | Entscheid | Seit |
| --- | --- | --- | --- | --- | --- | --- |
| SE-02 | Datenbank `randen` in IndexedDB: der ganze Betrieb (Mitarbeitende mit Namen, Lagerbereiche und Plätze mit Fotos, Lieferanten, Artikel, Chargen, Lagerbewegungen, Lieferungen mit dem Foto des Belegs, Bestellungen, Einkaufsliste, Inventuren, Rezepte mit Fotos, Produktionen, Speisekarten, Menüplan mit Menülinien, Essenszahlen und Wägungen, Verkäufe, Budgets, Temperaturen, Reinigungsplan und Hygiene-Kontrollen), dazu Ereignisse, ausgeführte Befehle und wer an diesem Gerät arbeitet. Bleibt, bis die Person den Betrieb löscht | `indexedDB` | `apps/web/src/data/db.ts`, `apps/web/src/data/dexie-storage.ts`; Seiten lesen über `apps/web/src/app/hooks.ts` | nein | ADR-0003, ADR-0006 | 14.11.2026 |
| SE-03 | Bitte an den Browser, die Daten bei knappem Platz nicht zu löschen (dauerhafter Speicher), beim Start der App | `storage.persist` | `apps/web/src/data/persistence.ts`, aufgerufen in `apps/web/src/app/AppData.tsx` | nein | ADR-0006 | 14.11.2026 |
| SE-04 | Cache des Service Workers (Cache Storage, Workbox): die Dateien der App, damit sie ohne Netz läuft. Wird mit jeder neuen Version ersetzt. Eine neue Version wartet, bis die Person «Neu laden» tippt (Hinweis über der Tab-Leiste); kommt die App in den Vordergrund, fragt sie höchstens stündlich bei der eigenen Adresse nach einer neueren Worker-Datei (`visibilitychange`, `registration.update()`), ohne Daten | `serviceWorker` | `apps/web/vite.config.ts` (`VitePWA`), `apps/web/src/app/service-worker-update.ts`, `apps/web/src/app/UpdateHintHost.tsx` | nein | ADR-0003, ADR-0041 | 14.11.2026 |
| SE-05 | sessionStorage `randen:reloaded-for-update`: Zeitpunkt des letzten Neuladens für eine neue Version, damit die App nicht in einer Schleife neu lädt. Bleibt, bis der Tab zu ist | `sessionStorage` | `apps/web/src/app/new-version.ts` | nein | ADR-0003 | 14.11.2026 |
| SE-12 | localStorage `randen:last-backup`: der Tag der letzten Sicherung, damit die App nach zwei Wochen ruhig daran erinnert. Gemerkt erst, wenn die Datei geteilt oder im Browser heruntergeladen ist, nicht, wenn sie sich in der installierten iOS-App nur als Vorschau öffnet. Kein Inhalt der Sicherung | `localStorage` | `apps/web/src/features/settings/last-backup.ts` | nein | ADR-0006 | 15.11.2026 |
| SE-13 | localStorage `randen:extras`: die Ansicht dieses Geräts, «Erweitert» oder Grundfunktionen (`{ on }`). Eine Anzeige, keine Betriebsdaten; nicht in der Sicherung. Welche Funktionen der Betrieb nutzt, steht im Betrieb (ADR-0015) | `localStorage` | `apps/web/src/app/view.ts` | nein | ADR-0014, ADR-0015 | 15.11.2026 |

## Funktionen des Geräts

| Kennung | Nebenwirkung | Im Code | Wo | Daten verlassen das Gerät? | Entscheid | Seit |
| --- | --- | --- | --- | --- | --- | --- |
| SE-06 | Kamera-App oder Dateiauswahl für ein Foto (Lagerbereich, Platz, Gericht, Beleg eines Einkaufs), nur nach einem Tipp: «Foto aufnehmen» oder «Aus Dateien wählen». Das Bild wird auf dem Gerät verkleinert und liegt danach in der Datenbank (SE-02) | `capture=`, `type="file"`, `createObjectURL` | `apps/web/src/ui/PhotoField.tsx`, `apps/web/src/ui/photo.ts` | nein | ADR-0006 | 14.11.2026 |

## Was die Person selbst hinausträgt

Jede dieser Nebenwirkungen beginnt mit einem Tipp der Person und zeigt vorher, was hinausgeht (ADR-0006, Punkt 4). Nichts davon geschieht von selbst.

| Kennung | Nebenwirkung | Im Code | Wo | Daten verlassen das Gerät? | Entscheid | Seit |
| --- | --- | --- | --- | --- | --- | --- |
| SE-07 | Drucken: Listen, Karten und Berichte (zum Beispiel Rezeptkarte, Speisekarte, Bestellung, Kontrollblatt) gehen an den Drucker oder in ein PDF. Im Browser über den Druckdialog des Geräts. In der installierten App auf iPhone und iPad tut der Druckdialog nichts (WebKit 327504): dort entsteht das PDF der Seite auf dem Gerät und geht über das Teilen-Menü (SE-08) an «Drucken» oder «In Dateien sichern»; jede Druckseite hat ihr PDF | `window.print` | `apps/web/src/ui/print.ts` (`usePrintAction`), `apps/web/src/ui/PrintButton.tsx`, das PDF aus `apps/web/src/ui/pdf/`; die Knöpfe und ihre PDFs in `apps/web/src/features/stock` (Journal `journal-pdf.ts`, Zählblatt `count-pdf.ts`), `apps/web/src/features/areas` (Rundgang `tour-pdf.ts`), `apps/web/src/features/recipes` (Rezeptkarte `cook-pdf.ts`), `apps/web/src/features/menu` (Gästeansicht `guest-pdf.ts`, Allergenmatrix `allergens-pdf.ts`), `apps/web/src/features/production` (Etikett `label-pdf.ts`, Menüplan `plan-pdf.ts`), `apps/web/src/features/numbers` (Monatsbericht `report-pdf.ts`), `apps/web/src/features/haccp` (Bericht Selbstkontrolle `report-pdf.ts`), `apps/web/src/features/purchasing` (Bestellung `order-pdf.ts`) | ja, nur auf Tipp der Person | ADR-0006, ADR-0019 | 15.11.2026 |
| SE-08 | Teilen über das Teilen-Menü des Geräts: ein Text (die Bestellung) oder eine Datei (das PDF einer Seite, die Sicherung, der Export der Speisekarte) geht an die App oder den Ort, den die Person wählt. Dateien teilt Randen nur in der installierten App auf iPhone und iPad, nur im Tipp und ohne Text; ein geschlossenes Menü ist ein Abbruch | `navigator.share` | `apps/web/src/ui/share-file.ts` (`shareOrDownload`, `canShareFiles`), genutzt von `apps/web/src/ui/print.ts`, `apps/web/src/features/settings/BackupSection.tsx` und `apps/web/src/features/menu/MenuCardPage.tsx`; der Text der Bestellung in `apps/web/src/features/purchasing/OrderPage.tsx` | ja, nur auf Tipp der Person | ADR-0006, ADR-0011, ADR-0019 | 15.11.2026 |
| SE-09 | Kopieren in die Zwischenablage: der Text einer Bestellung, den die Person danach selbst in eine Mail oder Nachricht einfügt. Gibt es keine Zwischenablage, markiert die Seite den Text zum Kopieren von Hand | `navigator.clipboard` | `apps/web/src/features/purchasing/OrderPage.tsx` (Bestellung) | ja, nur auf Tipp der Person | ADR-0006, ADR-0011 | 15.11.2026 |
| SE-10 | Als Datei sichern: die Sicherung des ganzen Betriebs, ein Export oder ein PDF, abgelegt dort, wo die Person es wählt. Im Browser als Download; in der installierten App auf iPhone und iPad über das Teilen-Menü (SE-08), weil iOS dort statt eines Downloads eine Vorschau zeigt | `download`, `createObjectURL` | `apps/web/src/ui/share-file.ts` (`downloadFile`), genutzt von `apps/web/src/features/settings/BackupSection.tsx` (Sicherung), `apps/web/src/features/menu/MenuCardPage.tsx` (Export der Speisekarte) und `apps/web/src/ui/print.ts` (PDF, wenn Teilen nicht geht) | nein, nur auf Tipp der Person | ADR-0006, ADR-0019 | 15.11.2026 |
| SE-11 | Datei einlesen über die Dateiauswahl: eine Sicherung zurückholen. Die Datei wird auf dem Gerät gelesen | `type="file"` | `apps/web/src/features/settings/files.ts`, `RestoreSection.tsx` | nein | ADR-0006 | 15.11.2026 |

## Kennt der Test, kommt heute nicht vor

`getUserMedia` (Kamerabild in der App) · `Notification` · `window.open` · `document.cookie` · `geolocation`

Wer eine davon braucht, trägt sie oben ein. Die Kamera läuft heute über die Kamera-App des Geräts (SE-06), nicht über ein Kamerabild in der App.
