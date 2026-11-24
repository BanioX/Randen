# ADR-0024: Erinnerungen ohne Server

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Auftrag (AP-8 «Erinnerungen ohne Server»; Abschnitt 0: Server, Konten, Sync und Push NEIN) und seinen Wünschen vom 23.11.2026 (W3 Hygiene-Vorschriften, W9 Saison und Stände). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Übernimmt:** Rettich-ADR-0090 (Kalender-Erinnerung als Datei, `calendarReminderFile`) und die Zahl am App-Symbol aus Rettich (`app/app-badge.ts`), angepasst an Randen.
- **Ergänzt:** [ADR-0006](0006-data-stays-on-the-device.md) (Punkt 4: die Kalenderdatei verlässt das Gerät nur auf Tipp), [ADR-0019](0019-drucken-und-sichern-ueber-pdf-und-teilen.md) (`share-file.ts` bekommt die Kalenderdatei)
- **Betrifft:** [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Kern-Teil `reminders`), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md) (eigene Schichten), [ADR-0025](0025-konten-sync-und-push.md) (Push in Stufe 2), [ADR-0031](0031-betriebsarten-saison-und-standplaetze.md) (Saison, Betriebskalender, Bewilligungen)
- **Löst:** K-24, K-25
- **Gebaut in:** noch nicht. AP-8, nach AP-4 (Schichten).

## Kontext

Randen meldet sich heute nur, wenn jemand die App öffnet. Das Cockpit «Heute» zeigt dann, was fällig ist (`cockpit.today`, `packages/core/src/modules/cockpit/contract.ts:283-292`). Wer am Morgen nicht hineinschaut, verpasst die Messung am Kühlschrank, den Bestellschluss beim Lieferanten oder die Bewilligung, die Ende Monat abläuft. Für einen Stand in der Saisonpause soll umgekehrt monatelang nichts fällig sein (W9).

Echte Mitteilungen bräuchten einen Server, der weiss, was wann fällig ist, und über den Push-Dienst des Herstellers sendet. Web Push gibt es für Web-Apps auf dem Home-Bildschirm seit iOS und iPadOS 16.4 (WebKit-Blog «Web Push for Web Apps on iOS and iPadOS», 16.2.2023). Server und Push sind nach Abschnitt 0 des Auftrags NEIN; sie bleiben Stufe 2 (AP-21, ADR-0025).

Rettich zeigt zwei Wege ohne Server:

- **Kalenderdatei** (Rettich-ADR-0090): `calendarReminderFile` baut im Kern eine Datei nach RFC 5545 mit einem Termin, Zeitzone Europe/Zurich mit Sommerzeitregel, Zeilenende CRLF, Umbruch nach 75 Byte, maskiertem Text und fester UID je Artikel und Tag. Rettich lädt sie herunter. In der installierten iOS-App öffnet ein Download aber nur eine Vorschau (ADR-0019, Kontext).
- **Zahl am App-Symbol:** Rettich setzt sie mit `navigator.setAppBadge` ohne Rückfrage. Auf iOS erscheint die Zahl nur in Web-Apps auf dem Home-Bildschirm und erst, wenn die Person Mitteilungen erlaubt hat (WebKit-Blog «Badging for Home Screen Web Apps», 25.4.2023). Weil Rettich nie fragt, bleibt das Symbol auf dem iPhone wohl leer; abgeleitet aus Code und Quelle, nicht auf einem Gerät geprüft.

Widersprüche aus dem Abgleich:

- **K-24:** Der Auftrag wünscht Kalender, die sich selbst nachführen. Das ginge nur über eine Adresse, die der Kalender regelmässig abruft; dafür braucht es einen Server. Mit einem Dienstplan gingen zudem Namen und Zeiten anderer Personen in den Kalender oder in einen Chat.
- **K-25:** Das Badge braucht auf iOS die Erlaubnis für Mitteilungen. `Notification` kommt im Code heute nicht vor ([`../nebenwirkungen.md`](../nebenwirkungen.md), «Kennt der Test, kommt heute nicht vor»).

## Entscheid

### 1. Drei Wege ohne Server

1. **Die Liste «Heute»** bleibt der erste Weg. Sie besteht und zeigt beim Öffnen, was fällig ist.
2. **Die Kalenderdatei** (`.ics`) bringt wiederkehrende Termine in den Kalender der Person. Der Kalender erinnert, auch wenn Randen geschlossen ist.
3. **Die Zahl am App-Symbol** zeigt, wie viel in «Heute» offen ist.

Randen schickt nie eine Mitteilung. Es gibt keinen Push, keinen Abruf im Hintergrund und keinen Dienst eines Dritten. Alle drei Wege lesen dieselbe Liste der Fälligkeiten, eine Abfrage im Kern (Name legt AP-8 fest), damit «Heute», Zahl und Datei nie auseinanderlaufen (ADR-0008). `reminders` ist ein Teil des Kerns (ADR-0022); ein Inhalt erscheint nur, wenn seine Funktion an ist.

### 2. Die Kalenderdatei

- **Kern:** `packages/core/src/domain/calendar-file.ts`, aus Rettich `calendar.ts`, umbenannt, weil `calendar` in Randen der Betriebskalender ist (ADR-0022, ADR-0031); rein und ohne Browser, erweitert um mehrere Termine je Datei (`VEVENT`), Wiederholung (`RRULE` täglich oder wöchentlich mit Wochentagen, Ende mit `UNTIL`), ausgelassene Tage (`EXDATE`), ganztägige Termine (`VALUE=DATE`), einen Hinweis vor dem Termin (`VALARM`, Vorlauf als Richtwert) und für geänderte oder gestrichene Schichten `SEQUENCE` und `STATUS:CANCELLED`.
- **Format nach RFC 5545:** Zeilenende CRLF, Zeilen über 75 Byte umgebrochen, nie mitten in einem Zeichen, Sonderzeichen maskiert, `VTIMEZONE` Europe/Zurich mit Sommerzeitregel, Zeiten mit `TZID`, `DTSTAMP` in UTC.
- **Feste UID je Termin**, gebildet nur aus Kennungen, nie aus Namen: zum Beispiel `haccp-<Messpunkt>@randen` für eine tägliche Messung oder `shift-<Schicht>@randen` für eine Schicht. Wer dieselbe Datei neu übernimmt, soll den Termin ändern statt ihn zu verdoppeln; auf dem iPhone ist das noch zu prüfen (Punkt 6).
- **Inhalte:**

| Inhalt | Termin | Funktion |
| --- | --- | --- |
| Messungen | je Messpunkt zur geplanten Uhrzeit, wiederkehrend | `haccp` (Kern) |
| Reinigung | Aufgaben des Reinigungsplans, täglich, wöchentlich oder monatlich | `haccp` (Kern) |
| Bestelltage | Bestellschluss je Lieferant, wöchentlich | `ordering` |
| Eigene Schichten | die Schichten einer Person aus dem Dienstplan | `roster` |
| Bewilligungen | Ablauf mit Vorlauf | `permits` |
| Saisonbeginn | ein Termin vor Beginn der Saison, Vorlauf als Richtwert | `calendar` (Kern) |
| Sicherung | wiederkehrend, im Takt der Erinnerung in der App (SE-12) | `data` (Kern) |

- **Was im Termin steht:** nur, was zu tun ist, etwa «Temperatur messen: Kühlschrank 1» oder «Bestellschluss: Lieferant B, 14:00». Keine Messwerte, keine Beträge, kein Lohn.
- **Ruhende Tage und Saison:** Geschlossene Wochentage, Ruhetage und Betriebsferien aus dem Betriebskalender (ADR-0031) stehen als ausgelassene Tage in der Serie. Eine Serie endet mit der Saison. In der Saisonpause entsteht keine neue Serie, bis auf den Termin «Saison beginnt».
- **Eine Änderung heisst neu teilen.** Eine Datei ist eine Momentaufnahme. Ändern sich Plan, Messpunkte oder Bestelltage, zeigt «Heute» eine ruhige Zeile «Kalender neu teilen». Dafür merkt sich das Gerät je Inhalt nur Tag und Prüfsumme der zuletzt geteilten Datei, nicht ihren Inhalt (Vorschlag: `localStorage` `randen:calendar-shared`).
- **Keine Kalenderadresse:** Die App sagt «Kalenderdatei», «In den Kalender übernehmen» und «Ändert sich etwas, teilst du die Datei neu.». Wörter für ein Abrufen über eine Adresse kommen nicht vor; der Sprachtest prüft das in allen Textkatalogen (ADR-0022, Punkt 4; K-24).

### 3. Teilen auf Tipp, und was hinausgeht

- **Teilen über `share-file.ts`** (`shareOrDownload`, `apps/web/src/ui/share-file.ts`): In der installierten iOS-App geht die Datei ins Teilen-Menü, im Browser wird sie heruntergeladen. Die Datei ist vor dem Tipp fertig, weil das Teilen-Menü sich nur direkt im Tipp öffnet (ADR-0019).
- **Der Teilen-Schritt nennt vorher, was hinausgeht**, in einem Satz über dem Knopf: «Namen und Zeiten von 6 Personen» beim Dienstplan des Teams (AP-4), «Deine Schichten vom 24. bis 30.11.» bei den eigenen Schichten, «Messpunkte und Uhrzeiten, keine Messwerte» bei der Selbstkontrolle.
- **Wohin die Datei geht, entscheidet die Person**, auch in einen Kalender in einer Cloud oder in einen Chat. Randen sendet nichts (ADR-0006, Punkt 4). Der Dienstplan für das ganze Team ist Sache von AP-4 und nur für Rollen mit Recht; jede Person teilt sonst nur die eigenen Schichten.

### 4. Die Zahl am App-Symbol

- **Badging API:** `navigator.setAppBadge(zahl)` und bei null `clearAppBadge()`, nur wo der Browser sie kennt. Die Zahl ist die Anzahl der fälligen Zeilen in «Heute» aus derselben Abfrage wie die Liste: fällige Messungen, Ware mit Verbrauchsdatum heute, offene Checklisten, vergessenes Ausstempeln, offener Tagesabschluss.
- **Erlaubnis nur nach Tipp:** Unter «Betrieb › Funktionen», Teil «Erinnerungen», steht der Schalter «Zahl am App-Symbol». Erst der Tipp fragt mit `Notification.requestPermission()`, darunter steht der Satz «Erlaubt die Zahl am App-Symbol. Randen schickt keine Mitteilungen.» (K-25). Beim Start fragt die App nie. Lehnt die Person ab, sagt die App, wo sie es in den Einstellungen des Geräts ändern kann.
- **Ehrlich zum Stand:** Ohne Server ändert sich die Zahl nur, solange Randen läuft. Die App sagt das beim Schalter: «Die Zahl stimmt beim letzten Öffnen von Randen.»
- **Pro Gerät:** Die Wahl liegt im `localStorage` (Vorschlag: `randen:badge`), nicht in der Sicherung. In den Gerätemodi «Pass» und «Stempeluhr» bleibt das Symbol ohne Zahl.

### 5. Pause in der Saison

Ruht der Betrieb (Betriebskalender, ADR-0031), verlangt «Heute» nichts, die Zahl am Symbol ist null, und die Serien in den Kalenderdateien haben dort keine Termine. Geräte, die mit Ware weiterlaufen, behalten ihre eigene Messung. Vor dem Saisonbeginn erinnern eine Zeile in «Heute» und ein Termin in der Kalenderdatei; der Vorlauf ist ein Richtwert, den der Betrieb ändert.

### 6. Vor dem Bau auf einem iPhone prüfen

Ob die installierte iOS-App eine Kalenderdatei so weitergeben kann, dass «Zum Kalender hinzufügen» erscheint, ist auf keinem Gerät geprüft. Ein Bericht im Forum von Apple (Januar 2024) sagt, aus einer Web-App erscheine nichts; eine Antwort von Apple fehlt. AP-8 prüft darum zuerst auf einem iPhone, installiert und in Safari, und trägt das Ergebnis in TD-40 ein:

- Nimmt `navigator.canShare({ files })` eine Datei vom Typ `text/calendar` an, und bietet das Teilen-Menü den Kalender an?
- Führt «In Dateien sichern» und danach Öffnen in «Dateien» zum Kalender?
- Ersetzt ein zweites Übernehmen mit derselben UID den Termin oder verdoppelt es ihn?

Führt kein Weg in den Kalender, baut AP-8 «Heute» und die Zahl am Symbol, bietet die Kalenderdatei nur dort an, wo sie ankommt, und sagt das im Bericht an Alban.

### 7. Wo die Person das findet

- **Unter «Betrieb › Funktionen», Teil «Erinnerungen»:** je Inhalt eine Zeile mit «Kalenderdatei teilen», dem Satz, was hinausgeht, und dem Tag, an dem die Datei zuletzt geteilt wurde; darunter der Schalter «Zahl am App-Symbol».
- **Dort, wo der Inhalt entsteht:** «Meine Schichten in den Kalender» beim Dienstplan (AP-4), «Ablauf in den Kalender» bei einer Bewilligung (AP-17), «Messungen in den Kalender» in der Selbstkontrolle.
- **In «Heute»:** die Zeile «Kalender neu teilen», sobald sich ein geteilter Inhalt geändert hat, und vor der Saison die Zeile zum Saisonbeginn.
- Die Demo-Betriebe zeigen dieselben Zeilen; geteilt wird auch dort nur auf Tipp.

### 8. Push bleibt Stufe 2

Echte Mitteilungen («Messung fällig», «Schicht morgen», «Bestellung bis 14 Uhr», «Bon über Zeit») brauchen einen Server und sind AP-21 (ADR-0025). Die Liste der Fälligkeiten aus Punkt 1 ist die Nahtstelle: Ein späterer Push liest dieselbe Abfrage. Heute entsteht dafür nichts im Code.

## Folgen

- Neue Zeilen in `nebenwirkungen.md`: `Notification` (nur `requestPermission`, nach Tipp; Daten verlassen das Gerät nicht) und `setAppBadge` (neue Art im Test `apps/web/src/side-effects.test.ts`), dazu die Speicher-Schlüssel für Badge und zuletzt geteilte Kalenderdateien. SE-08 und SE-10 nennen die Kalenderdatei als neuen Nutzer.
- Tests: Die Datei besteht einen Test nach RFC 5545 (CRLF, 75 Byte, Zeitzone, UID ohne Namen); Serien enden mit der Saison und lassen Ruhetage aus; die Zahl am Symbol stimmt mit «Heute» überein; die Erlaubnis wird nie ohne Tipp erfragt; keine Mitteilung wird je gezeigt; der Sprachtest findet die Wörter seiner Liste in allen Textkatalogen nirgends (ADR-0022, Punkt 4).
- Das Glossar bekommt «Kalenderdatei» und «Zahl am App-Symbol».
- Eine Messung, die um 15 Uhr fällig wird, zeigt die Zahl erst nach dem nächsten Öffnen. Der Kalender erinnert pünktlich, wenn die Person die Datei übernommen hat.
- Der Dienstplan im Kalender ist eine Kopie. Ändert sich eine Schicht, stimmt der Kalender erst nach dem neuen Teilen; die Zeile in «Heute» erinnert daran.

## Alternativen

- **Kalender über eine Adresse, die er abruft:** verworfen. Es braucht einen Server, der die Daten des Betriebs ausliefert (Stufe 2).
- **Mitteilungen ohne Server zu einer festen Zeit:** nicht möglich. Safari bietet nach heutigem Wissen keine Mitteilung, die ohne Server zu einer Uhrzeit erscheint; nicht auf einem Gerät geprüft.
- **Mitteilungen zeigen, solange Randen offen ist:** verworfen. Sie kämen nur, wenn ohnehin jemand hinschaut, und widersprächen dem Satz «Randen schickt keine Mitteilungen».
- **Zahl am Symbol ohne Erlaubnis, wie Rettich:** verworfen. Auf dem iPhone bliebe das Symbol leer.
- **Erinnerung per Mail oder SMS:** verworfen. Beides braucht einen Dienst ausserhalb des Geräts.

## Annahmen

- Die Liste der Fälligkeiten ist eine Abfrage im Kern, aus der «Heute», Zahl und Kalenderdatei lesen.
- Die Schlüssel `randen:badge` und `randen:calendar-shared` und der Ort des Schalters sind Claudes Wahl.
- In den Gerätemodi «Pass» und «Stempeluhr» zeigt das Symbol keine Zahl, weil das Gerät in der Küche steht.
- Die UID besteht nur aus Kennungen, damit ein Kalender keinen Namen in einer Kennung trägt.

## Offen

- Das Ergebnis der Prüfung auf dem iPhone (Punkt 6) entscheidet, ob die Kalenderdatei in der installierten iOS-App angeboten wird.
- Ob und wann Push kommt, entscheidet Alban mit E-24 (ADR-0025).
