# Auftrag: Randen ausbauen. Vom Küchenwerkzeug zum Betriebssystem des Gastrobetriebs

Du arbeitest im Repo `BanioX/Randen`. Dieser Auftrag ist gross und läuft über viele Sessions. Diese Session macht **Teil A** (Abschnitt 2) und hält danach an. Jede weitere Session baut **ein Arbeitspaket** mit dem Folge-Prompt am Ende.

---

## 0. Albans Entscheide für diesen Auftrag

Es gelten CLAUDE.md, Arbeitsweise 4 und ADR-0006. Ohne JA gilt NEIN.

| Frage | Antwort |
| --- | --- |
| Personal, Dienstplan, Arbeitszeit und Stempeln werden Teil von Randen (grössere Erweiterung des Produkts) | **JA** |
| Server, Konten, Sync oder Push bauen (Betriebsdaten verlassen das Gerät) | **NEIN**: nur ADR-Entwurf, Entscheidungsvorlage und Nahtstellen |
| Dienste, die Geld kosten (Domain, Hosting, Push-Dienst, Stores) | **NEIN** |
| Sprachmodelle oder fremde KI-Dienste aufrufen (ADR-0011) | **NEIN**: nur Verfahren, die auf dem Gerät laufen |

Übernimm diese Tabelle unverändert in `docs/intern/ausbau.md`. Jede Session liest sie dort.

---

## 1. Ziel

Randen wird das ruhige Betriebssystem eines Gastrobetriebs: Küche, Team, Zeit, Gäste und Zahlen an einem Ort. Ein Wirt in der Hochsaison darf trotzdem nicht überfordert werden.

**Warum:** Die grössten Sorgen der Branche sind die Personalkosten und der Mangel an Fachkräften, danach kommen Warenkosten und Bürokratie. Wirte haben keine Zeit für neue Software. Randen gewinnt nur, wenn es Arbeit abnimmt, statt neue zu machen.

**Leitsätze:**

1. **Erledigt statt verwaltet.** Jede tägliche Handlung dauert unter 10 Sekunden. Ein Foto oder ein Tippen ersetzt das Formular.
2. **Jede Küche wählt ihre Komplexität, jetzt bis zur einzelnen Option.** Ein Imbiss zu zweit sieht nach dem Einrichten nichts von Dienstplan und Stempeln. Eine Kantine mit 40 Mitarbeitenden sieht alles.
3. **Local-first bleibt der Kern.** Was ohne Server geht, kommt zuerst. Was einen Server braucht, wird vorbereitet (Ports, Felder, ADR), aber nicht gebaut (Abschnitt 0).
4. **Recht nur mit Quelle.** Arbeitsrecht wird behandelt wie HACCP: nur aus `docs/fakten.md`, in der App als «Richtwert» bezeichnet und vom Betrieb änderbar (ADR-0012).
5. **Schweiz zuerst:** L-GAV des Gastgewerbes, Arbeitsgesetz, kantonale Feiertage, CHF, Lernende, Militär- und Zivildienst.

---

## 2. Teil A: diese Session (noch kein Produktcode)

1. **Lesen:** CLAUDE.md, AGENTS.md, `docs/plan.md`, `docs/fehler.md`, `docs/schulden.md`, `docs/regeln.md`, `docs/design.md`, `docs/rettich.md` und die ADRs 0003, 0005 bis 0008, 0011, 0014, 0015, 0017, 0019 und 0020.
2. **Abgleichen:** Prüfe jeden Punkt dieses Auftrags gegen Code und Doku. Was es schon gibt (z. B. `team`, `StaffMember`, Cockpit «Heute», `price-change.ts`, PDF-Kit, `share-file.ts`), wird erweitert, nicht neu gebaut. Wo dieser Auftrag einem ADR widerspricht, nennst du den Widerspruch und schlägst eine Lösung vor.
3. **Masterplan** in `docs/intern/ausbau.md`: Albans Entscheide (Abschnitt 0), Ziel, Stufen, alle Arbeitspakete mit Stand (offen, in Arbeit, fertig), Abhängigkeiten und Reihenfolge. Ideen zum Geschäftsmodell (z. B. was später ein Abo freischaltet) stehen nur hier, nie in UI-Texten, Demo-Daten oder Commits (Arbeitsweise 5).
4. **ADR-Entwürfe** mit den nächsten freien Nummern (heute ab 0022), Status «Entwurf, zur Bestätigung durch Alban»:
   - Funktionen 2.0: Optionen, Pakete, Rollen, Gerätemodus (Abschnitt 3)
   - Team, Arbeitszeit und Zeit-Ledger (AP-2 bis AP-6)
   - Erinnerungen ohne Server (AP-8)
   - Konten, Sync und Push (Stufe 2): nur als Entscheidungsvorlage mit Optionen (a), (b), (c) und Empfehlung
5. **Fakten recherchieren:** In `docs/fakten.md` kommt ein neuer Abschnitt «Arbeit und Zeit im Gastgewerbe», jede Zahl mit Quelle und Datum nach Regel L-17. Zu recherchieren: L-GAV (Arbeitszeit je Betriebsart, Ruhetage, Ferien, Feiertage, Zuschläge, Pflicht zur Arbeitszeitkontrolle und was sie enthalten muss), Arbeitsgesetz und ArGV 1 (Höchstarbeitszeit, Ruhezeit, Nachtarbeit, Aufbewahrung der Verzeichnisse), ArGV 5 (Jugendliche und Lernende), Feiertage je Kanton, Trinkgeld und AHV, Datenschutz für Daten der Mitarbeitenden (revDSG). Ohne Quelle keine Zahl. Was unklar bleibt, kommt unter «Was offen bleibt».
6. **`docs/plan.md` nachführen:** neue Abschnitte und neue offene Entscheide.
7. **Bericht an Alban** (Abschnitt 6), dann anhalten.

---

## 3. Funktionen 2.0: alles einzeln schaltbar

Das ist der Kern dieses Auftrags. Heute gibt es Betriebsart, 11 Funktionen und die Ansicht «Erweitert» (ADR-0015). Neu werden alle Funktionen bis zur einzelnen Option schaltbar:

| Ebene | Neu? | Was | Gespeichert |
| --- | --- | --- | --- |
| Betriebsart | besteht | Was für ein Betrieb das ist | Betrieb |
| Funktion | besteht, wird erweitert | an oder aus | Betrieb |
| **Option** | neu | Feineinstellung je Funktion | Betrieb |
| **Rolle** | neu | Wer welche Funktion sieht und bedient | Betrieb |
| **Gerätemodus** | neu | Wofür dieses Gerät da ist: normal, Stempeluhr, Küchentablet am Pass | Gerät |
| Ansicht | besteht | Erweitert oder nicht | Gerät |

**Pakete:** «Schlank», «Üblich», «Alles» und «Eigene Auswahl». Ein Paket setzt nur Startwerte, danach lässt sich alles einzeln schalten.

**Anforderungen:**

- **Ein Register als einzige Quelle** (`FEATURE_CATALOG` in `packages/core/src/domain/`): Kennung, Name, ein Satz, Gruppe, Abhängigkeiten, Optionen mit Typ und Standard, Standard je Rolle, Vorschlag je Betriebsart und Teamgrösse, die Teile unter «Erweitert» und die Stufe (lokal oder Server). Navigation, Einrichten, Katalog-Seite und Tests lesen alle aus diesem Register.
- **«Betrieb › Funktionen» wird ein Katalog:** gegliedert in Gruppen (Küche, Einkauf, Gäste, Team und Zeit, Zahlen, Selbstkontrolle), mit einer Suche. Jede Funktion bekommt eine Karte mit einem Satz, «Was du danach siehst», aufklappbaren Optionen und sichtbaren Abhängigkeiten («braucht Team»).
- **Optionen, zum Beispiel:**
  - Stempeln: PIN ja oder nein; Pausen stempeln, automatisch nach Regel oder gar nicht; Runden (Standard: nicht runden; ob Runden erlaubt ist, steht in den Fakten); eigene Korrektur erlaubt ja oder nein; Foto beim Stempeln aus (Datenschutz).
  - Dienstplan: Wochenstart, Schichtvorlagen, Lohnkosten nur für Inhaber:in sichtbar, Regelprüfung als Warnung oder nur als Hinweis.
- **Ausschalten blendet nur aus.** Die Daten bleiben und rechnen weiter, Adressen bleiben erreichbar (wie in ADR-0015).
- **Nahtstelle für später:** Das Register kennt ein Feld `availability`, das heute immer «verfügbar» ist. So kann ein Abo später Funktionen freigeben, ohne dass etwas umgebaut werden muss. Es gibt keine Preise und keinen Hinweis darauf in der App.
- **Einrichten erweitern:** zwei neue Fragen. «Arbeitet dein Team in Schichten?» und «Wie erfasst ihr heute die Arbeitszeit?» (auf Papier, mit Excel, gar nicht, mit einem anderen System). Die Antworten schlagen `team`, `roster` und `time_clock` vor.
- **Migration:** Bestehende `Business.modules` bleiben gültig, mit Tests dazu.
- **Definition of Done ergänzen:** Jede neue Funktion braucht eine Kennung im Register, ihre Optionen, ihre Rollen, ihren «Erweitert»-Teil und ihre Stufe.

---

## 4. Arbeitspakete

Jedes AP nennt Ziel, Funktion, Umfang und Abnahme. Jedes AP ergibt einen oder mehrere PRs, wobei jeder PR genau ein Thema hat.

### Stufe 1: lokal, ohne Server

**AP-0: Fundament**
- Zuerst die Befunde mit hohem Risiko aus `docs/fehler.md` beheben (z. B. Allergene beim Import, das Formular «Betrieb» setzt das Einrichten zurück).
- Abnahme: Diese Befunde sind gestrichen und durch Tests abgedeckt, `pnpm check` ist grün.

**AP-1: Funktionen 2.0** (Abschnitt 3)
- Abnahme: Ein Imbiss zu zweit ist nach dem Einrichten so schlank wie heute. Jede ausgeschaltete Funktion hinterlässt keine Spur in der Navigation, im Cockpit oder in Listen.

**AP-2: Team und Rollen** (`team`, erweitert)
- `StaffMember` bekommt: Pensum in %, Vertragsart (Stundenlohn oder Monatslohn), Sollstunden, Ein- und Austritt, Rollen inklusive Aushilfe und Lernende, Verfügbarkeiten und eine PIN.
- Für den Jugendschutz wird nur gespeichert, bis wann die Person unter 18 ist, kein Geburtsdatum (Datenminimierung).
- Rechte je Rolle. «Wer arbeitet gerade an diesem Gerät?» wechselt mit PIN.
- Lohn und Margen sehen nur Inhaber:in und Küchenchef:in.
- **Ehrlich bleiben:** Eine PIN ist ein Sichtschutz, keine Verschlüsselung, denn die Daten liegen lesbar in IndexedDB. Prüfe, ob sensible Tabellen mit einem Schlüssel aus einem Passwort verschlüsselt werden sollen (WebCrypto, wie die Sicherung in ADR-0017), und halte das als ADR mit Empfehlung fest.

**AP-3: Stempeln** (`time_clock`)
- **Zeit-Ledger nach dem Vorbild des Lager-Ledgers (ADR-0007):** Jede Stempelung ist eine Buchung (Kommen, Pause, Gehen). Eine Korrektur ist eine neue Buchung mit Grund und der Person, die sie macht. Nichts wird überschrieben. Saldi werden berechnet, nie gespeichert (ADR-0008).
- **Gerätemodus «Stempeluhr»:** Vollbild, grosse Kacheln mit Namen, PIN, zwei Taps. Dazu eine Anleitung für «Geführter Zugriff» auf dem iPad. Funktioniert offline.
- **Plausibilität:** Springt die Uhr des Geräts zurück, zeigt die App einen Hinweis. Wer vergessen hat auszustempeln, bekommt am nächsten Tag einen Hinweis, und die Küchenleitung korrigiert.
- **Monatsblatt** pro Person als PDF zum Unterschreiben (über `ui/pdf/` und `share-file.ts`).
- Schichten über Mitternacht und die Umstellung auf Sommer- und Winterzeit werden getestet.
- Abnahme: Eine Stempelung dauert unter 5 Sekunden. Ein Eigenschaftstest über beliebige Buchungsfolgen ist grün. Das Monatsblatt stimmt mit dem Saldo überein.

**AP-4: Dienstplan** (`roster`)
- Woche und Monat, Schichtvorlagen inklusive geteiltem Dienst mit Zimmerstunde, Posten, Ziehen und Ablegen auf dem iPad, Woche kopieren.
- Bedarf optional aus Menüplan und Mahlzeiten.
- **Regelprüfung gegen die Fakten** (Ruhetage, Höchstarbeitszeit, Ruhezeit, Jugendliche) als Hinweis mit Quelle.
- **Lohnkosten der Woche** (nur für berechtigte Rollen) gegen den erwarteten Umsatz ergeben die Personalkostenquote.
- **Teilen ohne Server:** als PDF oder Bild für den Aushang und für WhatsApp, als `.ics` je Person für den eigenen Kalender.
- Vergleich von Plan und tatsächlich gestempelter Zeit.

**AP-5: Abwesenheiten und Saldi** (`absences`)
- Arten: Ferien, Krankheit, Unfall, Militär, Zivildienst und Zivilschutz, Mutterschaft und Vaterschaft, unbezahlt.
- Feiertage je Kanton (Daten mit Quelle; der Kanton wird beim Betrieb hinterlegt).
- Saldi je Person für Überzeit, Ferien, Ruhetage und Feiertage, dazu eine Jahresübersicht.
- Betriebsferien und Ruhetage des Betriebs (aus Rettich, Ferien-Check, ADR-0069).

**AP-6: Monatsabschluss und Lohn-Export** (`payroll_export`)
- Je Person: Stunden, Zuschläge nach den Fakten, Abwesenheiten.
- Export als CSV in einem offenen, dokumentierten Format und als PDF für die Treuhand. Keine Anbindung (ADR-0011).
- Option `tips`: Trinkgeld nach Stunden oder nach einem Schlüssel verteilen, mit den Fakten zu AHV.

**AP-7: Checklisten, Aufgaben und Übergabe** (`checklists`, `handover`)
- Öffnen, Schliessen, Mise en place und Reinigung als wiederkehrende Listen, mit «wer» und «wann».
- **Übergabe-Logbuch** zwischen den Schichten (z. B. «Lachs aus», «Kühlzelle 2 macht Geräusche»).
- Schulungsnachweise für Hygiene in der Selbstkontrolle (Rechtslage in `fakten.md` 4.1 prüfen).
- Das Cockpit unter «Heute» zeigt, was offen ist.

**AP-8: Erinnerungen ohne Server**
- Kalender-Abos als `.ics`: HACCP-Messungen, Bestelltage bei Lieferanten, eigene Schichten. Geteilt wird über `share-file.ts`, nach dem Vorbild von Rettichs Kalender-Erinnerung (ADR-0090).
- Das Badge am App-Symbol (App Badging API, wo vorhanden) und die Liste «Heute» in der App.
- Jede neue Nebenwirkung kommt in `nebenwirkungen.md`. Echtes Push braucht einen Server und gehört deshalb zu Stufe 2.

**AP-9: Schnell erfassen**
- **Lieferschein oder Beleg per Foto lesen:** tesseract.js und pdf.js, selbst gehostet, aus Rettich übernommen (siehe `plan.md`, «Danach»).
- Barcode (Rettich ADR-0014) und Mengen-Rad (Rettich ADR-0083).
- **Spracheingabe nur, wenn sie auf dem Gerät läuft.** Prüfe die Web Speech API in Safari: Schickt sie Audio an Apple, ist sie ohne Albans Entscheid ausgeschlossen. Als Alternative Whisper in WebAssembly prüfen: Grösse und Leistung auf dem iPhone messen und als ADR festhalten.
- **Import aus Excel oder CSV:** Artikel, Lieferanten, Preislisten, Rezepte und Mitarbeitende, mit Vorlage, Vorschau und Liste der Fehlerzeilen.
- Abnahme: Ein neuer Betrieb ist mit dem Import in 15 Minuten eingerichtet.

**AP-10: Kostenradar**
- Personalkostenquote und Prime Cost (Waren plus Personal) in den Zahlen.
- **Kostenalarm im Cockpit:** Der Wareneinsatz steigt oder ein Einkaufspreis ist gestiegen, dazu die betroffenen Gerichte (baut auf `price-change.ts` auf).
- **Tagesabschluss der Kasse als Datei importieren:** CSV, die Zuordnung der Spalten wird einmal eingerichtet. Die Person bringt die Datei selbst, es gibt keine Anbindung.
- Eine Prognose nach Wochentag, mit einfachen, offen dokumentierten Regeln.

**AP-11: Gäste und Sichtbarkeit (lokal)**
- Aus Speisekarte oder Tagesmenü entsteht ein Bild für Instagram, den WhatsApp-Status oder den Aushang (Canvas zu PNG, in den Formaten 1:1, 9:16 und A4), dazu ein Text zum Kopieren ins Google-Profil.
- Geteilt wird über das Teilen-Blatt. Die Allergene kommen aus der Berechnung. Keine Anbindung an Google oder Meta.

**AP-12: Pilot-Kit**
- Demo-Betriebe Imbiss, Tagesrestaurant und Kantine, mit Team, Dienstplan und Stempelungen.
- Messen, ob das Einrichten in 5 Minuten gelingt.
- Feedback-Frage nach einer Woche (Rettich ADR-0089; lokal, die Person schickt die Antwort selbst).
- Anleitung zum Installieren.

### Stufe 2: braucht Server. Nur mit JA in Abschnitt 0, bis dahin nur ADR-Entwurf und Nahtstellen

- **AP-20 Konten und Sync:** Konten mit Passkeys. Sync Ende-zu-Ende verschlüsselt: Der Server sieht nur Chiffretext, den Schlüssel hält der Betrieb. Hosting in der Schweiz. Für die Konflikte gibt es schon UUIDv7, `updatedAt` und `deletedAt`; die Ledger nehmen nur Buchungen dazu und schreiben nie zurück, deshalb gibt es dort kaum Konflikte.
- **AP-21 Web Push:** HACCP fällig, Schicht morgen, Bestellung bis 14 Uhr. Prüfen, ab welcher iOS-Version Push für installierte Web-Apps funktioniert.
- **AP-22 Zugang für Mitarbeitende:** den eigenen Plan auf dem eigenen Handy sehen, Verfügbarkeiten eintragen, einen Tausch anfragen, eigene Stunden und Saldi sehen. Stempeln am eigenen Handy als Option: Der Standort wird nur mit Einwilligung geprüft, nur ob die Person am Betrieb ist, und nie als Verlauf gespeichert.
- **AP-23 Speisekarte im Netz** mit QR-Code und Allergenfilter für Gäste.
- **AP-24 Mehrere Standorte:** Übersicht über alle Standorte, gemeinsame Rezepte und Artikel, Personal zwischen den Standorten.
- **AP-25 Assistent** (nur mit JA zur KI): Antworten auf Bewertungen, Rezept aus einem Foto, Vorschlag für Dienstplan und Menü. Opt-in, so wenige Daten wie möglich, klar gekennzeichnet.

### Stufe 3: Vision, nur im Masterplan

- **AP-30 Aushilfen-Pool je Region:** ein Marktplatz für Aushilfen. Rechtlich zu prüfen: Personalverleih nach AVG.
- **AP-31 Anonymer Branchenvergleich:** Wareneinsatz und Personalkostenquote im Vergleich zu ähnlichen Betrieben, opt-in.
- **AP-32 Anbindungen** an Kasse, Lieferanten, Buchhaltung und Google-Profil, über dieselben Befehle wie heute (Nahtstelle nach ADR-0011).

---

## 5. Wie du arbeitest

- Pro Session ein AP. Reihenfolge: Teil A, AP-0, AP-1, AP-2, AP-3, AP-4, AP-5, AP-7, AP-6, AP-8, AP-9, AP-10, AP-11, AP-12. Begründete Abweichungen sind erlaubt und kommen in den Masterplan.
- Neue Module baust du nach AGENTS.md, «Ein Modul». Mehrere Module parallel gehen mit dem Workflow in `docs/intern/auftraege/modules.workflow.js.txt`.
- Alles aus CLAUDE.md gilt weiter: Texte auf Schweizerdeutsch mit «du» und «ss», Geld als Ganzzahl, Previews für Alban, `pnpm check`, `main` zieht mit, Nebenwirkungen, Schulden, Lernbuch und Glossar.
- Zeitpunkte speicherst du als ISO-UTC, Kalendertage für Europe/Zurich.
- Bei Unklarheit triffst du eine Annahme, hältst sie im ADR fest und nennst sie im Bericht. Ausnahme sind die Themen aus Abschnitt 0: Dort fragst du immer.

---

## 6. Bericht an Alban (nach jedem AP)

Auf Deutsch, kurz und fürs Handy lesbar:

1. Was gebaut ist (3 bis 5 Punkte)
2. Previews (`sheet.png`)
3. Was offen ist
4. Entscheide als (a), (b) mit deiner Empfehlung
5. Das nächste AP

Danach den Stand in `docs/intern/ausbau.md` nachführen.

---

## Folge-Prompt (für jede weitere Session)

> Lies `CLAUDE.md` und `docs/intern/ausbau.md`. Nimm das nächste offene Arbeitspaket, baue es nach den Regeln dort, führe den Stand nach und berichte mir kurz. Es gelten Albans Entscheide in `docs/intern/ausbau.md`.
