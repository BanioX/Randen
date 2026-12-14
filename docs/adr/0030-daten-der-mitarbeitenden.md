# ADR-0030: Daten der Mitarbeitenden: Minimierung, Sichtbarkeit, Aufbewahrung, Verschlüsselung

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Auftrag (Abschnitt 0: «Personal, Dienstplan, Arbeitszeit und Stempeln werden Teil von Randen» JA; AP-2: «Prüfe, ob sensible Tabellen … verschlüsselt werden sollen, und halte das als ADR mit Empfehlung fest») und seinen Wünschen vom 23.11.2026 (W3 Zeitstempeln und Lohn, W7 kleine Teams mit vielen Aushilfen). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ergänzt:** [ADR-0006](0006-data-stays-on-the-device.md) (Daten der Mitarbeitenden bleiben auf dem Gerät; «Alles löschen» warnt innerhalb der Frist), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (die PIN gehört nicht in die Sicherung), [ADR-0015](0015-betriebsarten-und-funktionen.md) (Gesundheitsdaten brauchen einen eigenen Entscheid; für Mitarbeitende ist er hier gefasst)
- **Betrifft:** [ADR-0003](0003-three-layers-local-first.md) (weich löschen), [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Gerätemodus), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md) (Zeit-Ledger, Frist), [ADR-0025](0025-konten-sync-und-push.md) (Standort und Rolle des Betreibers in Stufe 2), [ADR-0026](0026-dokument-ansicht-vor-dem-drucken.md) (Stil «Formular»), [ADR-0029](0029-kasse-und-belege.md) (`lohn.csv` im Monatspaket), [ADR-0033](0033-vermittler-fuer-die-kopplung.md) (Ablauf und Sperren auf Handys), [ADR-0034](0034-rollenprofile-stufen-und-arbeitsplatz.md) (Rollenprofile, heikle Rechte, Handys der Mitarbeitenden; ersetzt die Option `team.wageVisibility` aus Punkt 5)
- **Löst:** K-19, K-20, K-23, K-27 (Sichtbarkeit), K-43, K-44 und den Teil von K-42 in Stufe 1
- **Gebaut in:** noch nicht. AP-2 (Felder, Rechte, PIN, Datenblatt, Löschplan), AP-3 (Stempeluhr ohne Foto), AP-5 (Abwesenheiten), AP-6 (Lohn-Export und «Meine Daten»), AP-10 (Personalkosten nur für Berechtigte).

## Kontext

Mit Team und Zeit führt Randen zum ersten Mal Lohn, Arbeitszeit und Abwesenheiten von Menschen, die nicht selbst entschieden haben, Randen zu nutzen. Der Betrieb darf über seine Mitarbeitenden nur bearbeiten, was für den Arbeitsvertrag nötig ist; Gesundheitsangaben sind besonders schützenswert; Systeme, die das Verhalten am Arbeitsplatz überwachen, sind nicht erlaubt, die Erfassung von Arbeitszeit schon; Zeit- und Lohnunterlagen müssen Jahre bleiben, danach gelöscht werden; Mitarbeitende haben ein Recht auf Auskunft und auf ihre Daten. Das alles steht mit Quelle in [`../fakten.md`](../fakten.md), Abschnitt «Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk» (dort auch Datenschutz und Aufbewahrung).

Was es heute gibt:

- `StaffMember` kennt nur Name, Rolle und «aktiv» (`packages/core/src/model/business.ts:73-83`). Buchungen zeigen auf die Kennung der Person, nicht auf ihren Namen: `StockMovement.actor` (`packages/core/src/model/stock.ts:150`), `measuredBy` und `doneBy` (`packages/core/src/model/haccp.ts:50` und `:76`).
- Wer an einem Gerät arbeitet, steht in der Tabelle `meta` des Geräts (`currentStaffId`, `apps/web/src/data/db.ts:19-22` und `:69`).
- Die Sicherung nimmt jede Zeile jeder Tabelle des Betriebs mit (`packages/core/src/modules/settings/backup.ts:34-40`, ADR-0017, Punkt 1). Ein Mitglied des Teams wird weich gelöscht, die Buchungen behalten es (ADR-0017, Punkt 6).
- «Alles löschen» geht jederzeit (`settings.deleteAll`, `packages/core/src/modules/settings/use-cases.ts:181-189`; [`../regeln.md`](../regeln.md), E.3).
- Verschlüsseln kann Randen bisher nur die Sicherung: PBKDF2-SHA-256 mit 600'000 Runden und AES-GCM mit 256 Bit (`apps/web/src/features/settings/backup-crypto.ts:3` und `:10`).
- Rettich sperrt die App auf Wunsch mit Face ID oder dem Gerätecode (Rettich-ADR-0086). Die Sperre ist ein Sichtschutz, verschlüsselt nichts und steht nicht in der Sicherung.

Widersprüche aus dem Abgleich:

- **K-19:** AP-2 verlangt eine Prüfung, ob sensible Tabellen mit einem Schlüssel aus einem Passwort verschlüsselt werden sollen. Format und Verschlüsselung sind Albans Entscheide (ADR-0017).
- **K-20:** Zeitbuchungen und Lohnunterlagen müssen Jahre bleiben; ADR-0006 und regeln.md, E.3, versprechen «jederzeit endgültig löschen».
- **K-23:** Krankheit, Unfall und Mutterschaft sind Gesundheitsangaben; ADR-0015 (`docs/adr/0015-betriebsarten-und-funktionen.md:110`) verlangt dafür einen eigenen Entscheid.
- **K-27 (Sichtbarkeit):** Lohn und Personalkosten dürfen nur berechtigte Rollen sehen; der Auftrag gibt sie Inhaber:in und Küchenchef:in pauschal.
- **K-42 (Stufe 1):** Stempeln mit Standort wäre eine neue Funktion des Geräts und neue Personendaten (`geolocation=()` in `apps/web/public/_headers:9`).
- **K-43:** Ein Foto bei jeder Stempelung überwacht einzelne Personen (regeln.md, E.4).
- **K-44:** Ein Hash einer PIN mit vier Ziffern in der Sicherung lässt sich sofort erraten.

## Entscheid

### 1. Was Randen je Person führt

| Angabe | Wozu | Wann sie geht |
| --- | --- | --- |
| Name, wie Treuhand und Monatsblatt die Person kennen | jede Buchung, Monatsblatt, Lohn-Export | ersetzt durch eine Kennung nach Ablauf der Frist (Punkt 9) |
| Rollenprofil (ADR-0034) | wer was sieht und bedient | mit dem Namen |
| Pensum in %, Vertragsart (Stundenlohn oder Monatslohn), vereinbarte Wochenstunden | Soll, Saldi, Regelprüfung | nach Ablauf der Frist |
| Lohnart und Ansatz in Rappen pro Stunde oder Monat (ADR-0004), Lohnstufe des Regelwerks | Bruttolohn im Lohn-Export, Personalkosten | nach Ablauf der Frist |
| Ein- und Austritt (Kalendertage) | Soll anteilig, Frist, Löschplan | nach Ablauf der Frist |
| Lernende:r ja oder nein, Berufsschul- und Kurstage | Regelprüfung für Lernende | Kurstage mit dem Ende der Lehre, das Merkmal mit der Frist |
| Verfügbarkeiten, freiwillig und nur von der Person selbst | Dienstplan | sofort beim Austritt |
| `adultFrom`, nur bei Jugendlichen (Punkt 3) | Jugendschutz | an diesem Tag, bei Lernenden zwei Jahre später |
| PIN als Hash (Punkt 6) | Sichtschutz am Gerät | sofort beim Austritt |

Alle neuen Felder an `StaffMember` sind optional; ein alter Betrieb bleibt gültig.

### 2. Was Randen nie führt

**AHV-Nummer, Adresse, Geburtsdatum, Foto, Diagnose, Arztzeugnis.** Dazu in Stufe 1 keine Telefonnummer und keine E-Mail (Annahme: Randen braucht sie für nichts) und kein Bild eines Altersausweises; der bleibt beim Betrieb auf Papier. Die AHV-Nummer und die Adresse führt die Treuhand. Lohn-Export, Monatsblatt und «Meine Daten» enthalten keine dieser Angaben (Abnahme von AP-6). Ein Test prüft, dass `StaffMemberSchema` und die Exporte keine Felder mit diesen Namen tragen.

### 3. Jugendschutz ohne Geburtsdatum

- **`adultFrom`** ist ein Kalendertag (`YYYY-MM-DD`, Europe/Zurich) mit der Bedeutung «ab diesem Tag volljährig». Gesetzt wird er nur bei Personen unter 18; für alle anderen speichert Randen nichts zum Alter.
- Daraus berechnet Randen die anderen Altersgrenzen, die `fakten.md` («Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk») für Jugendliche und Lernende nennt, als feste Abstände in Jahren. Eine Grenze ohne Quelle prüft Randen nicht.
- **Gelöscht wird `adultFrom` an diesem Tag**, bei Lernenden zwei Jahre später, weil für sie nach `fakten.md` eine Altersgrenze über 18 gilt. Damit die Verzeichnisse nachvollziehbar bleiben, hält die Regelprüfung zu jeder Schicht fest, welche Regeln galten (ADR-0023, Punkt 7).
- **Ehrlich:** Der Tag verrät das Geburtsdatum genauso. Der Gewinn liegt darin, dass für Volljährige nichts gespeichert wird und das Datum geht, sobald es nicht mehr gebraucht wird. In der App heisst das Feld «Jugendschutz: volljährig ab».

### 4. Abwesenheiten mit Gesundheitsbezug

- **Arten** nach E-16 (a): Ferien, Krankheit, Unfall, Militär, Zivildienst und Zivilschutz, Mutterschaft und Vaterschaft, unbezahlt.
- **Nur Art, Datum und Grad** (in Prozent). Keine Diagnose, kein Symptom, kein Foto eines Arztzeugnisses, kein Freitext zum Grund.
- **Sichtbar** für Inhaber:in und die Person selbst. Alle anderen, gleich mit welchem Rollenprofil, sehen im Dienstplan und an der Stempeluhr nur «abwesend»; kein Profil kann mehr bekommen, und auf ein Handy kommt die Art nie, auch die eigene nicht (ADR-0034, Punkt 9).
- **Hygiene:** Muss eine Person nach `fakten.md` (Abschnitt «Selbstkontrolle und HACCP») von Lebensmitteln fernbleiben, erfasst AP-7 nur «nicht in der Küche bis …», ohne Grund (Annahme).
- Für Bewohner:innen von Heimen und Spitälern (ADR-0015, Zeile 110) bleibt der Entscheid offen; dieses ADR gilt nur für Mitarbeitende.

### 5. Wer was sieht

- **Lohn** (Ansatz, Lohnstufe, Bruttolohn, Lohnkosten im Dienstplan, Personalkostenquote und Prime Cost in den Zahlen) sieht nur, wer das heikle Recht «Löhne sehen» hat (ADR-0034): fest Inhaber:in, in den Vorlagen sonst nur Geschäftsführung; jede andere Rolle nur in einer Kopie mit diesem Schalter, etwa «Manager:in mit Löhnen». Vergeben kann es nur, wer es selbst hat. Das Recht ersetzt die Option `team.wageVisibility` (E-11, neu gefasst in ADR-0034). Nur wer es für die Aufgabe braucht. Auf ein Handy kommt Lohn nie, auch der eigene nicht (ADR-0034, Punkt 9).
- **Fehlt ein Ansatz**, zeigt die App «Lohn fehlt» statt einer Zahl (ADR-0008). Die Formeln der Personalkosten kommen mit Quelle in AP-10 (K-27).
- **Jede Person sieht ihre eigenen** Stunden, Saldi, Abwesenheiten und ihren eigenen Lohn, nach ihrer PIN.
- **Stempeluhr:** Kacheln nur mit Vorname oder Kurzname. Für alle sichtbar sind keine Saldi, keine Gründe und kein Lohn; nach der Buchung geht der Bildschirm zurück zur Übersicht, ohne Rest der Person.
- **Keine Vergleiche** zwischen Personen, keine Ranglisten, keine Leistungszahlen (ADR-0023, Punkt 13; regeln.md, E.4).

### 6. PIN: Sichtschutz, keine Verschlüsselung

- **Gespeichert** als Hash mit eigenem Salz je Person (PBKDF2-SHA-256 über WebCrypto, wie die Sicherung) in einer Tabelle des Geräts (Vorschlag `staffPins`), wie `meta` ausserhalb von `TABLE_NAMES`. Die PIN wird nie angezeigt, nie exportiert und reist **nicht in der Sicherung** (K-44).
- **Nach dem Zurückholen** einer Sicherung hat niemand eine PIN. Inhaber:in vergibt je Person eine erste PIN, die die Person beim ersten Stempeln ändert.
- **Falsche Eingaben:** Nach fünf falschen PINs wartet das Gerät 30 Sekunden (Annahme).
- **Die App sagt es ehrlich**, bei der PIN und im Datenblatt: «Die PIN schützt vor Blicken, nicht vor dem Auslesen des Geräts.»
- Die PIN wechselt die Person am Gerät und schützt den Gerätemodus (ADR-0022): Verlassen nur mit der PIN einer Person mit dem Recht «Einstellungen des Betriebs» (ADR-0034).

### 7. Keine Verschlüsselung in IndexedDB in Stufe 1

E-12 (a). Lohn und Abwesenheiten liegen wie alle Daten des Betriebs lesbar in IndexedDB (SE-02). Gründe:

- **Eine PIN ist kein Schlüssel.** Vier bis sechs Ziffern ergeben höchstens eine Million Möglichkeiten. Wer die Datenbank kopiert, probiert sie ausserhalb des Geräts durch, auch mit 600'000 Runden.
- **Keine Abfragen.** Verschlüsselte Felder lassen sich nicht abfragen oder indexieren. Saldi, Dienstplan und Personalkosten müssten alles entschlüsseln, und die Live-Abfragen von Dexie bräuchten einen Umbau.
- **Verlust bei vergessenem Passwort.** Ein Schlüssel aus einem Passwort der Inhaberin oder des Inhabers hiesse: Passwort weg, Daten weg. Das steht gegen die Pflicht, Zeit- und Lohnunterlagen Jahre aufzubewahren (Punkt 9).
- **Wenig Schutz im Betrieb.** Solange die App offen ist, liegt der Schlüssel im Arbeitsspeicher; die Ableitung blockiert den Tab etwa eine Sekunde (TD-30).

Stattdessen:

- **Gerätecode** auf jedem Gerät, das Randen hält; die App empfiehlt ihn beim ersten Mitarbeitenden.
- **App-Sperre** nach Rettich-ADR-0086 für das Gerät der Inhaberin oder des Inhabers: Face ID oder Gerätecode über WebAuthn, ohne Server, Einstellung in `randen:app-lock` und nicht in der Sicherung. Auf dem gemeinsamen Küchen-iPad beweist sie nur, dass jemand den Code des iPads kennt; dort bleibt die PIN der Sichtschutz.
- **Sicherung mit Passwort:** Führt der Betrieb Lohn oder Abwesenheiten, steht der Schalter «mit Passwort verschlüsseln» der Sicherung von Anfang an auf ein (ADR-0017, Punkt 3; Annahme).

### 8. Kein Foto, kein Standort

- **Kein Foto beim Stempeln** (E-13 (a), K-43). Die PIN genügt; ein Foto wäre ein stärkeres Mittel als nötig. Randen setzt nie eine Gesichtserkennung oder einen Bildvergleich ein.
- **Kein Standort in Stufe 1** (K-42). `geolocation=()` bleibt in der Permissions-Policy. Stempeln am eigenen Handy mit Standort gehört zu Stufe 2 (AP-22, ADR-0025): nur freiwillig, nur «am Betrieb ja oder nein», nie Koordinaten oder ein Verlauf, und immer auch am Gerät im Betrieb möglich. Stempeln am eigenen Handy ohne Standort, über die Kopplung im WLAN des Betriebs, ist nach ADR-0034 schon in Stufe 1 möglich, sobald Alban E-14 (b) erlaubt.
- **Fahrer:innen** werden nie geortet. Der Küchenmonitor zeigt nur «unterwegs seit» (ADR-0027).

### 9. Aufbewahren und löschen

- **Frist:** Zeitbuchungen, Monatsblätter, Abwesenheiten, Lohn-Export und die Stammdaten, die dafür nötig sind, bleiben so lange, wie `fakten.md` («Arbeit und Zeit im Gastgewerbe und im Lebensmittelhandwerk») es für Zeit- und Lohnunterlagen verlangt. Vorschlag: 10 Jahre ab Ende des Kalenderjahres. In der App ist die Frist ein «Richtwert», den der Betrieb ändern kann, nie unter die gesetzliche Mindestfrist.
- **«Alles löschen»** bleibt möglich (regeln.md, E.3), warnt aber, wenn Unterlagen innerhalb der Frist liegen: «Darin sind Arbeitszeiten und Lohnangaben, deren Frist bis 31.12.2036 läuft. Sichere den Betrieb zuerst.» Darunter steht «Sicherung erstellen». Den Entscheid trifft der Betrieb; Randen sperrt nichts (K-20).
- **Löschplan beim Austritt:** Am Tag des Austritts zeigt Randen, was sofort geht (PIN, Verfügbarkeiten, `adultFrom`, Berufsschultage) und was bis zum Ende der Frist bleibt (Name, Rollenprofil, Vertrag, Lohnangaben, Zeitbuchungen, Monatsblätter, Abwesenheiten). Die Person wird inaktiv, ihr Handy wird gesperrt (ADR-0033, Punkt 8; ADR-0034); ihre Buchungen behalten sie (ADR-0017, Punkt 6).
- **«Person endgültig entfernen»** gibt es erst nach Ablauf der Frist (Vorschlag Befehl `staff.erase`). Er ersetzt den Namen durch eine Kennung («Person 7») und löscht die übrigen Stammdaten. Die Kennung der Person bleibt, damit Buchungen und Kennzahlen stimmen (ADR-0008); `actor`, `measuredBy` und `doneBy` zeigen weiter auf sie.
- Zeitbuchungen werden bis dahin nie geändert und nie weich gelöscht (ADR-0023, Punkt 11).

### 10. «Meine Daten» und Datenblatt

- **Export «Meine Daten»** je Person: ein PDF zum Lesen im Stil «Formular» (ADR-0026) und eine CSV-Datei zum Weiterverwenden, mit Stammdaten, Zeitbuchungen, Monatsblättern, Saldi, Abwesenheiten und eigenem Lohn. Ausgelöst von der Person mit ihrer PIN oder von Inhaber:in. Die Datei verlässt das Gerät nur über Teilen oder Sichern (SE-08, SE-10).
- **Datenblatt für Mitarbeitende:** eine Seite im Stil «Formular», erzeugt aus den tatsächlichen Einstellungen des Betriebs: welche Daten, wozu, wer was sieht, wie lange, was das Gerät verlässt (nur durch den Betrieb an seine Treuhand, im Monatspaket nach ADR-0029), kein Foto, kein Standort, was die PIN schützt und was nicht. Neutrale Sprache für Dritte (ADR-0026). Ein Teil «Handys» nennt, was auf eingeladene Handys kommt und was nie, Ablauf, Sperren und den Vermittler; der Hinweis beim Einladen ist ein Auszug davon (ADR-0034, Punkt 12). Ändert sich eine Einstellung (PIN, wer Löhne sieht, Handys), schlägt Randen vor, das Blatt neu auszugeben.
- **Verantwortlich ist der Betrieb.** Solange nichts das Gerät verlässt (ADR-0006), bearbeitet niemand ausser dem Betrieb die Daten seiner Mitarbeitenden. Mit Konten und Sync in Stufe 2 würde der Betreiber des Servers Auftragsbearbeiter (ADR-0025).

## Folgen

- `StaffMember` bekommt in AP-2 die optionalen Felder aus Punkt 1; eine Dexie-Version mit Test; eine alte Sicherung bleibt gültig.
- Neue Tabelle des Geräts für die PINs, nicht in `TABLE_NAMES`, nicht in der Sicherung, nicht in «Über Randen»; ein Test prüft, dass weder Sicherung noch Export einen PIN-Hash enthalten.
- Tests je Vorlage der Rollen (ADR-0034): Lohn sieht nur, wer darf; Abwesenheiten mit Gesundheitsbezug sieht nur Inhaber:in und die Person; die Stempeluhr zeigt keine Saldi.
- Neue Nebenwirkungen: `randen:app-lock` und die Freigabe `publickey-credentials-create` und `publickey-credentials-get` in der Permissions-Policy (mit der App-Sperre in AP-2); die PIN-Tabelle in der Zeile der Datenbank (SE-02).
- Neue Befehle (Vorschläge): `staff.erase` und `staff.exportMine`; dazu die Warnung in `settings.deleteAll`.
- Glossar: Datenblatt für Mitarbeitende, Löschplan, «volljährig ab», «Meine Daten».
- Ein verlorenes Gerät mit lesbaren Lohn- und Abwesenheitsdaten kann für den Betrieb eine Meldung nach `fakten.md` auslösen. Gerätecode und App-Sperre senken dieses Risiko; das Datenblatt nennt es.

## Alternativen

- **Lohn und Abwesenheiten mit einem Passwort verschlüsseln** (E-12 (b)): verworfen für Stufe 1, aus den Gründen in Punkt 7. Ein Schlüssel vom Gerät über die WebAuthn-Erweiterung PRF (seit Safari 18) wäre bequemer als ein Passwort, hat aber dasselbe Problem: Schlüssel weg, Daten weg. Neu zu prüfen, sobald Stufe 2 kommt oder ein Pilotbetrieb es verlangt.
- **Geburtsdatum speichern:** verworfen. Es bliebe auch für Volljährige und verriete mehr als nötig.
- **Nur «unter 18: ja oder nein»:** verworfen. Die übrigen Altersgrenzen aus `fakten.md` und das Ende des Schutzes liessen sich nicht berechnen.
- **Foto beim Stempeln als Option** (E-13 (b)): verworfen. Die PIN genügt.
- **PIN in der Sicherung:** verworfen (K-44). Ein Hash von vier Ziffern ist sofort erraten.
- **Lohn für Küchenchef:in immer sichtbar** (E-11 (b)): verworfen als Standard der Vorlage; mit «Löhne sehen» in einer Kopie möglich (ADR-0034).
- **Löschen innerhalb der Frist sperren:** verworfen. Sichern, Zurückholen und Löschen sind ein Recht der Person (regeln.md, E.3); die Pflicht trägt der Betrieb, Randen warnt.

## Annahmen

- Keine Telefonnummer und keine E-Mail in Stufe 1; die PIN hat vier bis sechs Ziffern; nach fünf Fehlern wartet das Gerät 30 Sekunden.
- Nach dem Zurückholen vergibt Inhaber:in erste PINs; die Sicherung schlägt mit Teamdaten ein Passwort vor.
- Die Frist von 10 Jahren ab Ende des Kalenderjahres ist ein Vorschlag, bis `fakten.md` die Fristen belegt.
- «Nicht in der Küche bis …» ohne Grund deckt die Pflicht aus der Hygiene; AP-7 prüft das mit `fakten.md`.

## Offen

- Ob «Monatsende» statt des genauen Tags für `adultFrom` genügt (verrät weniger, schützt höchstens einen Monat länger), legt AP-2 fest.
- Ob die «Personalien» im Verzeichnis nach Arbeitsgesetz ein Geburtsdatum Jugendlicher verlangen, ist nicht geklärt; die Wegleitung dazu ist nicht gelesen. Die Frage gehört in `fakten.md` unter «Was offen bleibt».
- Ob Randen Unterlagen nach Ablauf der Frist selbst entfernt oder nur anbietet, legt AP-5 fest. Vorschlag: anbieten, nie still löschen.
- E-11 (wer Lohn sieht, neu gefasst in ADR-0034), E-12 (Verschlüsselung), E-13 (Foto beim Stempeln) und E-16 (Abwesenheiten mit Gesundheitsbezug) entscheidet Alban.

## Nachtrag 14.12.2026: Kürzel und Name auf Einträgen der Selbstkontrolle (TD-55)

- Seit Revision 4 der Sicherung (ADR-0017) tragen Temperaturen, Hygienekontrollen und Wareneingänge Kürzel und Namen der Person, die sie erfasst hat, so wie sie an diesem Tag hiessen (`measuredByInitials`/`measuredByName`, `doneByInitials`/`doneByName`, `receivedByInitials`/`receivedByName`). Der Bericht stimmt damit mit dem Papier überein, auch nach einer Umbenennung. Zeilen von vorher bleiben ohne diese Felder und zeigen den heutigen Namen.
- Der Name steht damit nicht mehr nur in der Tabelle der Mitarbeitenden, sondern auf jedem dieser Einträge. Er verlässt das Gerät wie bisher nur mit Sicherung, Bericht oder Export.
- Folge für `staff.erase` (Punkt 9, noch nicht gebaut): Der Befehl muss auch diese Felder ersetzen, sonst bliebe der Name nach dem endgültigen Entfernen in den Einträgen stehen. Ob die Selbstkontrolle den Namen bis zum Ende ihrer eigenen Frist behalten muss, ist offen und gehört in `fakten.md`; den Entscheid trifft Alban, bevor `staff.erase` gebaut wird.
