# ADR-0023: Team, Arbeitszeit und Zeit-Ledger

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Auftrag (Abschnitt 0: «Personal, Dienstplan, Arbeitszeit und Stempeln werden Teil von Randen» JA; AP-2 bis AP-6) und seinen Wünschen vom 23.11.2026 (W3: «Zeitstempeln», «Lohn»; W7: kleine Teams mit vielen Aushilfen im Stundenlohn). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ergänzt:** [ADR-0007](0007-stock-ledger.md) (dasselbe Muster für die Zeit), [ADR-0008](0008-computed-not-stored.md) (Saldi und Guthaben werden berechnet), [ADR-0012](0012-facts-with-sources.md) (Recht mit Quelle, erweitert um Arbeitszeit und Lohn)
- **Betrifft:** [ADR-0003](0003-three-layers-local-first.md) (Soft-Delete gilt nicht für Zeitbuchungen), [ADR-0004](0004-money-units-and-prices.md) (Lohn in Rappen), [ADR-0006](0006-data-stays-on-the-device.md), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Zurückspielen ist kein Zusammenführen), [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Modul «Team und Zeit», Rollen, Stempeluhr), [ADR-0024](0024-erinnerungen-ohne-server.md) (Schichten als Kalenderdatei), [ADR-0026](0026-dokument-ansicht-vor-dem-drucken.md) (Monatsblatt im Stil «Formular»), [ADR-0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) (Zeitbuchungen gehen nicht über die Kopplung), [ADR-0030](0030-daten-der-mitarbeitenden.md) (welche Daten, wer sieht was, wie lange)
- **Löst:** K-17, K-18, K-21, K-22, K-37 und zusammen mit ADR-0030 K-20
- **Gebaut in:** noch nicht. AP-2 (Team und Rollen), AP-3 (Stempeln), AP-4 (Dienstplan), AP-5 (Abwesenheiten und Saldi), AP-6 (Monatsabschluss und Lohn-Export).

## Kontext

Alban hat Personal, Dienstplan, Arbeitszeit und Stempeln für Randen freigegeben. Die ersten Kunden arbeiten mit kleinen Teams und vielen Aushilfen im Stundenlohn (W7); für sie zählt jede Minute, die erfasst oder vergessen wird. Das Recht verlangt eine Arbeitszeitkontrolle, die die Person unterschreibt, und Verzeichnisse, die über Jahre aufbewahrt werden. Wie oft, wie lange und mit welchem Inhalt, steht mit Quelle in [`../fakten.md`](../fakten.md), Abschnitt «Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk»; für Bäckerei und Metzgerei im Abschnitt «Handwerk: Metzgerei und Bäckerei».

Was es heute gibt:

- `StaffMember` kennt nur Name, Rolle und «aktiv» (`packages/core/src/model/business.ts:73-83`). Jede Buchung trägt die handelnde Person (`actor`), etwa `StockMovement.actor`.
- Das Lager-Ledger ist das Vorbild: `createStockLedger` ist der einzige Ort, der Bestand ändert (`packages/core/src/application/stock-ledger.ts:78`), eine Bewegung wird nur angefügt (`packages/core/src/model/stock.ts:138`), und ein Eigenschaftstest prüft beliebige Buchungsfolgen (`packages/core/test/stock-ledger.test.ts:324`).
- Jeder Befehl läuft idempotent über `runCommand` (`packages/core/src/application/command.ts:97-111`); die Uhr kommt über den Port `Clock` mit `now()` und `today()`.

Widersprüche aus dem Abgleich:

- **K-21:** CLAUDE.md kennt als harte Regel nur das Lager-Ledger; ADR-0008 nennt nur Allergene, Diät, Herkunft, Wareneinsatz und Marge.
- **K-17:** regeln.md, E.4 (`docs/regeln.md:79`) verbietet die Überwachung einzelner Personen. Arbeitszeit, Saldi und Monatsblatt je Person verlangt aber das Gesetz.
- **K-18:** Eine Stempeluhr auf einem zweiten iPad hätte eigene Daten; Dienstplan, Saldi und Lohn-Export auf dem Bürogerät sähen sie nicht (ADR-0006, Konsequenzen). Zurückspielen leert das Gerät und ersetzt alles (ADR-0017, Punkt 2).
- **K-22:** Arbeitsrecht soll wie die Selbstkontrolle ein Richtwert mit Quelle sein. Gesetzliche Höchstwerte sind aber belegt, Gesamtarbeitsverträge ändern sich mit Datum, und Feiertage hängen am Kanton, den `Business` nicht kennt.
- **K-37:** Unklar ist, ob «Lohn» eine Lohnabrechnung mit Abzügen meint.
- **K-20:** Zeitbuchungen müssen Jahre bleiben; ADR-0006 verspricht «jederzeit endgültig löschen».

## Entscheid

### 1. Das Zeit-Ledger

- **Nur angefügte Buchungen** (`TimeEntry`, Tabelle `timeEntries`, neue Dexie-Version). Arten: `clock_in` («Kommen»), `break_start` («Pause»), `break_end` («Weiter»), `clock_out` («Gehen») und `correction` («Korrektur»).
- **Felder (Vorschlag, AP-3 legt sie fest):** `id` (UUIDv7), `businessId`, `staffId` (wessen Zeit), `kind`, `at` (Zeitpunkt der Arbeit, ISO-UTC, auf die Sekunde), `recordedAt` (Uhr des Geräts beim Schreiben), `actor` (wer gebucht hat), `source` (`clock`, `manual` oder `file`).
- **Eine Korrektur** verweist auf die Buchung, die sie ersetzt oder aufhebt (`corrects`), oder trägt eine fehlende Buchung nach. Sie nennt die neue Art und Zeit oder «aufgehoben», einen Grund und die handelnde Person. Eine Korrektur kann eine Korrektur korrigieren; es gilt die jüngste. Nichts wird überschrieben.
- **Nur das Ledger schreibt Zeit:** ein Port, der nur anfügt (wie `EventLog.append`, `packages/core/src/ports/storage.ts:95-98`), und Befehle des Moduls «Team und Zeit». Zeitbuchungen haben kein `updatedAt` und kein `deletedAt`.
- **Kein gespeicherter Zustand.** Anders als das Lager mit seinen Chargen hat die Zeit keinen Bestand. Ob jemand da ist oder Pause macht, Dauern, Saldi, Überzeit, Ruhetags-, Feiertags- und Ferienguthaben werden aus den Buchungen berechnet, nie gespeichert (ADR-0008).

### 2. Neue harte Regel

CLAUDE.md bekommt in AP-3 unter «Harte Regeln»: **«Arbeitszeit ändert nur das Zeit-Ledger.** Jede Änderung der Arbeitszeit schreibt eine Zeitbuchung, eine Korrektur ist eine neue Buchung mit Grund und Person. Monatsblatt, Saldi und Lohn-Export lesen die Buchungen.» (K-21)

### 3. Minuten und Rappen

- **Dauern sind Ganzzahlen in Minuten.** Gerechnet wird aus den Zeitpunkten in UTC auf die Sekunde; je Tageszeile wird die Dauer einmal auf ganze Minuten gerundet, kaufmännisch. Wochen und Monat addieren die ganzen Minuten der Tageszeilen. Das ist kein «Runden» im Sinn der Option `rounding` (Punkt 9), sondern das Weglassen der Sekunden, für beide Seiten gleich.
- **Lohn im Stundenlohn** ist Rappen pro Stunde mal Minuten durch 60, einmal pro Zeile kaufmännisch gerundet (ADR-0004, Punkt 4). Eine Zeile ist eine Person, ein Monat und eine Lohnart (Grundlohn, Nachtzuschlag, Sonntagszuschlag, Überzeit, Anteile für Ferien, Feiertage und 13. Monatslohn). Summiert werden Ganzzahlen.
- **Zuschläge** stehen in Basispunkten (ADR-0004, Punkt 6), mit Quelle in `fakten.md`. Ein **Monatslohn** ist ein Betrag in Rappen pro Monat; wie er bei Ein- oder Austritt anteilig wird, steht in `fakten.md`.
- **Fehlt ein Ansatz**, zeigt die App «Lohn fehlt» statt einer Zahl (ADR-0008, Punkt 5). Stunden mit zwei Nachkommastellen erscheinen nur als Anzeige im Monatsblatt und im Export, berechnet aus den Minuten.

### 4. Arbeitstag, Mitternacht und Umstellung

- **Arbeitstag ist der Kalendertag des Beginns in Europe/Zurich.** Ein Dienst von 18:00 bis 02:00 gehört zum Tag, an dem er begann, für Monatsblatt und Saldo. Für die Wochenhöchstarbeitszeit, Nacht- und Sonntagsstunden wird jede Dauer genau an den Grenzen geteilt (Montag 00:00, Beginn der Nacht, Beginn des Sonntags), wie die Regeln in `fakten.md` es verlangen.
- **Nicht der Geschäftstag der Kasse.** Der Geschäftstag endet um 04:00 (`Business.businessDayEndsAt`, ADR-0027) und ordnet Bons und Kasse. Die Arbeitszeitkontrolle zählt Kalendertage. Eine Backstube, die um 02:00 beginnt, gehört zum neuen Tag, nicht zum Geschäftstag davor.
- **Die Umstellungsnacht zählt die tatsächlich verstrichene Zeit.** Ein Dienst von 22:00 bis 06:00 dauert in der Nacht auf die Winterzeit 9 Stunden, in der Nacht auf die Sommerzeit 7. Das Monatsblatt zeigt die Uhrzeiten in Zürcher Zeit und schreibt die Umstellung dazu.
- Der Fehler F-27 («Heute» wechselt um Mitternacht nicht) wird vorher in AP-0 behoben.

### 5. Eigenschaftstest

Wie ADR-0007, Punkt 3, mit fast-check über beliebige Folgen von Buchungen und Korrekturen, auch unmöglichen (zweimal «Kommen», «Weiter» ohne «Pause»):

- **Monatsblatt = Summe der Tage = Saldo** des Monats für jede Person.
- Keine Dauer ist negativ, keine Minute zählt doppelt, und eine aufgehobene Buchung zählt nie.
- Die Auswertung ist für jede Folge bestimmt. Was nicht aufgeht, steht als «zu prüfen» da und wird nie still repariert.

Dazu feste Tests für einen Dienst über Mitternacht, beide Umstellungsnächte und einen geteilten Dienst mit Zimmerstunde.

### 6. Plausibilität

- **Befehle prüfen die Folge.** «Pause» ohne offenen Dienst oder zweimal «Kommen» weist die App mit einem ruhigen Satz ab. Was trotzdem schief ist, etwa aus einer Datei, zeigt die Auswertung als «zu prüfen».
- **Uhr zurückgestellt:** Das Gerät merkt sich den letzten Zeitpunkt, den es gesehen hat, in der Tabelle `meta` (Gerät, nicht Sicherung). Liegt die Uhr dahinter, zeigt die App einen Hinweis. Erkennen lässt sich das, verhindern nicht; die App sagt das so.
- **Vergessen auszustempeln:** Ein offener Dienst über den Tagesrahmen aus `fakten.md` hinaus erscheint am nächsten Tag in «Heute» für die Person und für Rollen mit `all` in «Team und Zeit». Korrigieren darf die Küchenleitung mit Grund; die Person selbst nur mit der Option `selfCorrection`.

### 7. Regelwerke

- **Am Betrieb:** `Business.ruleSet` mit `arg` (Arbeitsgesetz allein), `l_gav` (L-GAV des Gastgewerbes), `gav_bakery` (GAV Bäckerei, Konditorei und Confiserie), `gav_meat` (GAV Fleisch). Dazu `seasonal` (Saisonbetrieb im Sinn des L-GAV, nicht die Saison des Betriebskalenders) und `smallBusiness` (Kleinbetrieb). Vorgeschlagen nach Betriebsart (ADR-0031), gefragt beim ersten Stempeln.
- **Werte nur aus `fakten.md`** («Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk», für die zwei GAV auch «Handwerk: Metzgerei und Bäckerei»), je Wert mit Quelle, Marke nach L-R17, «gültig ab» und «gültig bis». Im Kern stehen sie als Daten mit Quelle, wie die Temperaturgrenzen (`packages/core/src/modules/haccp/limits.ts:4-17`). Gerechnet wird mit der Fassung, die am Arbeitstag galt; der Monatsabschluss nennt sie.
- **Der Betrieb kann jeden Wert ändern**, etwa wegen einer Bewilligung oder einer Abmachung, die Randen nicht kennt. Gespeichert wird die Abweichung mit Datum und Person; wo, legt AP-4 fest (Vorschlag: `featureOptions` der Funktion). **Jede Lockerung eines gesetzlichen Werts bleibt sichtbar:** in den Einstellungen, bei jeder Regelprüfung und auf Monatsblatt und Lohn-Export, mit dem Wert aus `fakten.md` daneben.
- **Kanton am Betrieb** (`Business.canton`, AP-5), gefragt beim ersten Bedarf (erster Feiertag, erster Dienstplan). Feiertage je Kanton sind Daten mit Quelle und «gültig ab» in `fakten.md`.
- **ADR-0012 wird erweitert:** Die harte Regel in CLAUDE.md zu rechtlichen Angaben nennt neben Allergenen, Mehrwertsteuer und Temperaturen auch «Arbeitszeit und Lohn».

### 8. Regelprüfung als Hinweis

Der Dienstplan und die Saldi prüfen gegen das Regelwerk: Ruhetage, Höchstarbeitszeit, Ruhezeit, Pausen, Jugendliche. Eine Prüfung blockiert nie eine Stempelung und nie einen Plan. Sie zeigt einen ruhigen Hinweis mit Regel, Wert und Quelle; mit der Option `ruleCheck` `warning` steht er deutlicher da, blockiert aber ebenso wenig. Die App ist ein **Hilfsmittel, kein Nachweis** (`docs/regeln.md:81`, ADR-0012, Punkt 3).

### 9. Runden aus, Pausen gestempelt

- Eine Buchung speichert immer den genauen Zeitpunkt. Die Option `rounding` kennt nur `none`. Ein weiterer Wert kommt nur mit Quelle in `fakten.md` (der GAV Fleisch erlaubt ein begrenztes Runden, das im Mittel ausgeglichen ist) und rechnet dann nur in der Auswertung, nie zum Nachteil der Person.
- Pausen werden gestempelt (`breaks` `clock`). Mit `auto_rule` zählt die Auswertung eine fehlende Pause nach Regel und schreibt «nicht gestempelt» dazu; mit `none` zählt sie keine.

### 10. Ein Gerät hält die Zeit

- **Stufe 1 stempelt auf dem Gerät, das den Betrieb hält** (K-18): im Gerätemodus «Stempeluhr» oder in der normalen Ansicht. Eine Kachel mit Vorname, die PIN und zwei Taps, unter 5 Sekunden, offline.
- **Zusammenführen per Datei** (E-14 (a)): Ein zweites Gerät gibt seine Zeitbuchungen eines Zeitraums als Datei aus, das Gerät des Betriebs fügt sie an. Buchungen mit bekannter `id` werden übersprungen, nichts wird ersetzt. Die Person trägt die Datei selbst (ADR-0006, Punkt 4). Das ist kein Zurückspielen der Sicherung.
- Über die Kopplung im WLAN (ADR-0028) gehen Zeitbuchungen nicht, bis Alban nach dem Versuch neu entscheidet (E-14 (b)). Mehrere Geräte über einen Server bleiben ADR-0025.

### 11. Nie ändern, nie weich löschen

Zeitbuchungen werden nie geändert und nie weich gelöscht, bis die Frist aus ADR-0030 abläuft. Das weicht bewusst von ADR-0003, Punkt 3, ab. Tritt eine Person aus, bleiben ihre Buchungen mit Namen bis zum Ende der Frist. «Alles löschen» warnt innerhalb der Frist und bietet vorher die Sicherung an; «Person endgültig entfernen» nach der Frist regelt ADR-0030 (K-20).

### 12. «Lohn» heisst Export für die Treuhand

Randen macht keine Lohnabrechnung (E-15 (a), K-37). Der Lohn-Export enthält je Person Stunden, Nacht-, Sonntags- und Feiertagsstunden, Überzeit, Zuschläge nach Regel mit Quelle, Abwesenheiten, Saldi, den Bruttolohn aus Stunden und Ansatz und die Fassung der Regeln. Abzüge für Sozialversicherungen, Quellensteuer und eine Lohnabrechnung macht die Treuhand. In der App heisst es «Lohn-Export», nie «Lohnabrechnung». Wie Trinkgeld verteilt und vermerkt wird, entscheidet AP-6 mit Quelle (Option `tips`).

### 13. Je Person nur, was Gesetz und Lohn verlangen

Das präzisiert regeln.md, E.4 (K-17):

- Je Person zeigt Randen nur Arbeitszeit, Pausen, Saldi, Abwesenheiten, Monatsblatt und Lohn-Export, sichtbar für die Person selbst und für Rollen mit Recht (ADR-0022, ADR-0030).
- Nie Vergleiche zwischen Personen, nie Ranglisten, nie Leistungszahlen: keine «Bons pro Person», keine Liste der Verspätungen, keine Sortierung nach Überzeit.
- Plan gegen gestempelte Zeit erscheint je Person als Differenz im Saldo, nicht als Liste über das Team.
- Kein Foto beim Stempeln und kein Standort in Stufe 1 (ADR-0030).

### 14. Monatsblatt

Je Person und Monat ein Monatsblatt im Stil «Formular» über die Dokument-Ansicht (ADR-0026), zum Unterschreiben, in neutraler Sprache («Unterschrift Mitarbeiter:in», «Unterschrift Betrieb»). Den Inhalt nennt `fakten.md`, Abschnitt «Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk». Es liest dieselben Buchungen wie Saldo und Lohn-Export und speichert nichts.

## Folgen

- Neue Tabelle `timeEntries` mit Dexie-Version und Test; eine alte Sicherung ohne diese Tabelle gilt als leer (AP-0). Neue Felder am Betrieb (`ruleSet`, `seasonal`, `smallBusiness`, `canton`) sind optional.
- Keine neue Nebenwirkung ins Netz. Der letzte gesehene Zeitpunkt liegt in `meta` (SE-02); der Gerätemodus in `randen:device-mode` (ADR-0022). Die Datei zum Zusammenführen nutzt Teilen und Sichern (SE-08, SE-10) und das Einlesen (SE-11); ihre Zeilen werden nachgeführt.
- CLAUDE.md bekommt die harte Regel aus Punkt 2 und die Erweiterung aus Punkt 7. Das Glossar bekommt Zeit-Ledger, Kommen, Pause, Weiter, Gehen, Korrektur, Monatsblatt und Regelwerk.
- `fakten.md` muss die Abschnitte «Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk» und «Handwerk: Metzgerei und Bäckerei» tragen, bevor AP-4 die Regelprüfung baut. Ohne Quelle zeigt die App keine Regel.
- Die Monatsblätter einer Person stimmen mit dem Lohn-Export überein (Abnahme von AP-6).

## Alternativen

- **Schichten als Zeilen mit Beginn und Ende, die man ändert:** verworfen. Jede Änderung überschriebe die alte Zeit; die Kontrolle verlangt nachvollziehbare effektive Zeiten, und ein späterer Abgleich hätte Konflikte.
- **Arbeitstag gleich Geschäftstag der Kasse:** verworfen. Die Arbeitszeitkontrolle zählt Kalendertage, und die Backstube um 02:00 fiele auf den Vortag.
- **Stunden mit Kommastellen** wie die Vorlage der Kontrollstelle: verworfen. Kommazahlen runden unsichtbar; Minuten als Ganzzahl rechnen genau, die Stunden sind nur Anzeige.
- **Runden als Standard:** verworfen. Ein Runden zu Lasten der Person kürzt Lohn und Saldo.
- **Volle Lohnabrechnung mit Abzügen** (E-15 (b)): verworfen. Sie braucht alle Sozialversicherungen mit Quelle und trägt Haftung.
- **Stempeluhr auf einem zweiten Gerät mit Kopplung im WLAN** (E-14 (b)): später, nach dem Versuch AP-19 und einem neuen Entscheid.
- **Regeln fest im Code, nicht änderbar:** verworfen. Bewilligungen und Abmachungen weichen ab; ADR-0012 verlangt änderbare Richtwerte.

## Annahmen

- Der Arbeitstag ist der Kalendertag des Beginns; für die Zuordnung einer Schicht über Mitternacht im Saldo fand die Recherche keine Regel.
- Die Umstellungsnacht zählt die tatsächlich verstrichene Zeit; abgeleitet, nicht belegt.
- Das Weglassen der Sekunden je Tageszeile ist Claudes Wahl.
- Die Feldnamen in Punkt 1 sind ein Vorschlag; AP-3 legt sie fest.

## Offen

- Ob eine Bestätigung in der App die Unterschrift auf dem Monatsblatt ersetzt, ist nicht geklärt (`fakten.md`, «Was offen bleibt»). Bis dahin wird auf Papier unterschrieben.
- Ob der L-GAV für einen Dönerstand ohne Konsum vor Ort und für Lieferdienste gilt, steht in `fakten.md`, Abschnitt «Take-away, Lieferung und Stände», und bleibt dort offen, wo die Quelle fehlt. Randen schlägt dann ein Regelwerk vor und nennt die Unsicherheit.
- E-14 (zweites Gerät), E-15 (was «Lohn» heisst) und E-16 (Abwesenheiten mit Gesundheitsbezug, ADR-0030) entscheidet Alban.
