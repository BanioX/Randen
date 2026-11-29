# ADR-0034: Rollenprofile, Stufen und Arbeitsplatz je Rolle

- **Status:** Entwurf, zur Bestätigung durch Alban (24.11.2026)
- **Datum:** 2026-11-24
- **Entscheid von:** Alban für die Richtung (24.11.2026, W14: «Je nach dem sieht der ganze Screen oder die Funktionen unten ganz anders aus»; W16: «der chef muss wie einen manager haben der vielleicht löhne sieht und einen der löhne nicht sieht»; W18 mit der Bauregel R-4 der Suite). Den Entscheid zu privaten Handys hat Alban Claude überlassen («Du entscheidest nach Sinn!», E-29); Claude schreibt die Einzelheiten. Die Wünsche stehen wörtlich in [`../intern/auftraege/wuensche-2026-11.md`](../intern/auftraege/wuensche-2026-11.md), die Bauregeln in [`../intern/auftraege/suite-bauregeln-2026-11-24.md`](../intern/auftraege/suite-bauregeln-2026-11-24.md), die Kürzel W, E, AP und K im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ersetzt:** [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md), Punkt 10 (feste Rollen mit `all`, `work`, `none`); die Option `team.wageVisibility` aus [ADR-0030](0030-daten-der-mitarbeitenden.md), Punkt 5
- **Ergänzt:** [ADR-0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) (für Handys von Personen geht neben Bons eine gefilterte Lesekopie über die Kopplung), [ADR-0033](0033-vermittler-fuer-die-kopplung.md) (Einladung, Schlüssel des Betriebs, wer sperren darf)
- **Betrifft:** [ADR-0003](0003-three-layers-local-first.md) (Ports), [ADR-0005](0005-contract-first-modules.md) (jede Operation trägt ihren Zugriff), [ADR-0006](0006-data-stays-on-the-device.md), [ADR-0008](0008-computed-not-stored.md) (verborgen ist nicht «fehlt»), [ADR-0013](0013-iphone-ipad-web.md), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (neue Tabellen, verpackter Schlüssel), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md), [ADR-0025](0025-konten-sync-und-push.md), [ADR-0026](0026-dokument-ansicht-vor-dem-drucken.md), [ADR-0029](0029-kasse-und-belege.md), [ADR-0032](0032-erkennung-auf-dem-geraet.md) (QR-Code lesen), [ADR-0035](0035-plattformfaehig-bauen-fuer-die-suite.md) (plattformfähig bauen)
- **Löst:** W14, W16, R-4; K-16 vollständig; die offene Frage aus ADR-0022, ob Küchenchef:in Rollen ändern darf
- **Gebaut in:** noch nicht. AP-2 baut Mechanik, Vorlagen, Durchsetzen, Arbeitsplatz, Editor und mehrere Betriebe (Punkt 14). Einladung, Schlüssel des Betriebs und Lesekopie auf Handys kommen mit dem Paket des Vermittlers nach AP-19 (ADR-0033).

## Kontext

Alban will, dass Rollen den ganzen Bildschirm bestimmen (W14): Wareneingang interessiert Service und Küche nicht, nur Chef:in und Einkauf. Und er will Stufen (W16): eine Geschäftsführung über mehreren Betrieben, darunter Manager:innen, eine mit Löhnen und eine ohne. Später scannen Mitarbeitende einen QR-Code, den die Chefin zeigt, und ihr Randen richtet sich nach ihrem Profil ein (W14).

Was heute gilt:

- `StaffRoleSchema` kennt sechs feste Rollen, `StaffMember` trägt genau eine davon (`packages/core/src/model/business.ts:73-83`). Nichts prüft sie, auch nicht die `scopes` jeder Operation (`packages/core/src/contract/operation.ts:5-19`). Wer handelt, steht als `actor` im `AppContext` (`packages/core/src/application/command.ts:16-23`); alle Use Cases entstehen an einer Nahtstelle, `createUseCases` (`application/index.ts:25`).
- Die Leiste unten zeigt fünf feste Einträge, nur der vierte hängt an den Funktionen (`tabItemsFor`, `apps/web/src/app/nav.ts:117`). Die App öffnet genau einen Betrieb (`apps/web/src/app/AppData.tsx:63-100`); jede Zeile trägt aber schon `businessId` (`syncFields`, `model/primitives.ts:107-113`).
- ADR-0022, Punkt 10, plant zehn feste Rollen mit `all`, `work` und `none` je Modul; eine Person mit mehreren Rollen bekäme den weitesten Zugriff. ADR-0030 lässt Lohn mit einer Option `team.wageVisibility` auch Küchenchef:in sehen (E-11). ADR-0028 lässt über die Kopplung nur Gästebestellungen gehen. ADR-0033 macht das Neuverbinden automatisch und verweist für Einladung, Rechte und Sperren auf dieses ADR.
- Die Suite verlangt mit R-4: Rechte nach W16 statt fester Rollen, Profile als Zeilen je Betrieb, nur «Inhaber:in» fest, die Küchenrollen als Vorlagen der Gastronomie, `access` an jeder Operation und derselbe Filter beim Senden an fremde Geräte (R-1, R-2, R-5: eigener Ordner, Importgrenze, neutrale Namen).
- **Unterschriften mit WebCrypto** (gelesen am 24.11.2026 in den Daten von MDN, [`browser-compat-data`, `api/SubtleCrypto.json`](https://github.com/mdn/browser-compat-data/blob/main/api/SubtleCrypto.json), und auf der Seite [SubtleCrypto: sign()](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/sign), Stand 27.4.2025): Ed25519 zum Unterschreiben, Prüfen und Erzeugen gibt es ab Safari 17 (iOS gleich), Chrome 137 und Firefox 129; Safari erzeugt dabei zufällige statt feste Unterschriften. ECDSA gibt es in Safari seit Version 7 und in allen Browsern, die Randen kennt. ADR-0033 nutzt schon die Kurve P-256 (ECDH).
- **Links auf iOS:** Eine Adresse, die die Kamera-App aus einem QR-Code liest, öffnet Safari, nicht die installierte Web-App; beide haben getrennte Daten. Nicht auf einem Gerät gemessen (Annahme, Abnahme mit dem Paket).

Widersprüche aus dem Abgleich:

- Feste Rollen (ADR-0022) gegen Profile aus Rechten (W16, R-4). Lösung: Punkt 1 bis 3; ADR-0022, Punkt 10, verweist hierher.
- «Weitester Zugriff» bei mehreren Rollen gegen Stufen, die man vergleichen muss (W16, Buchstabe 3). Lösung: ein Profil je Person (Punkt 2).
- `team.wageVisibility` (ADR-0030) gegen das heikle Recht «Löhne sehen». Lösung: das Recht ersetzt die Option; E-11 wird neu gefasst (Offen).
- ADR-0028 («nur Gästebestellungen, kein Team») gegen Handys mit Plan und eigenen Stunden (W14, E-29). Lösung: Punkt 9; für Geräte des Betriebs bleibt ADR-0028, wie es ist.

## Entscheid

### 1. Rollenprofile aus Rechten

Ein **Rollenprofil** (in der App «Rolle», im Code `AccessProfile`) gibt jeder Funktion des Registers eine Stufe und schaltet daneben heikle Rechte. Kern-Teile zählen dabei als Funktionen (ADR-0022, Punkt 5).

| Stufe | Kennung | Heisst |
| --- | --- | --- |
| nichts | `none` | ausgeblendet wie eine ausgeschaltete Funktion: kein Einstieg, keine Karte im Cockpit, nichts in «＋ Erfassen» und Suche; die Daten rechnen weiter (ADR-0008) |
| sehen | `view` | Listen und Einzelheiten lesen |
| bedienen | `operate` | die täglichen Handlungen der Funktion: Wareneingang buchen, Temperatur messen, Bon weiterschalten, selbst stempeln |
| verwalten | `manage` | Stammdaten, Vorlagen und Optionen der Funktion; Einträge anderer stornieren oder ändern, soweit die Funktion das kennt |

Jede Stufe schliesst die tieferen ein. Nicht zu verwechseln mit den Stufen 1 bis 3 des Ausbaus (ohne Server, mit Server, Vision). **Heikle Rechte** sind eigene Schalter, unabhängig von den Stufen:

| Recht | Kennung | Öffnet |
| --- | --- | --- |
| Löhne sehen | `see_wages` | Ansätze, Bruttolohn, Lohnkosten im Dienstplan, Personalkosten in den Zahlen (ADR-0030, Punkt 5) |
| Zahlen und Margen sehen | `see_figures` | Wareneinsatz, Marge, Deckungsbeitrag, Umsatz, Budget und Kostenquoten. Einkaufspreise zeigt schon «sehen» bei Artikel und Lieferanten |
| Kasse sehen | `see_cash` | Kassenstand, erwarteter Betrag und Differenz im Tagesabschluss, Fahrerkassen anderer. Ohne das Recht zählt «bedienen» blind (ADR-0029, Option `blindCount`) |
| Arbeitszeit anderer korrigieren | `correct_others_time` | Buchungen anderer sehen und korrigieren, mit Grund (ADR-0023, Punkt 2) |
| Personen und Rollen verwalten | `manage_people` | Personen anlegen, Rollen zuweisen und bearbeiten, Handys einladen und sperren, nach den Regeln aus Punkt 4 |
| Einstellungen des Betriebs | `manage_settings` | Funktionen und Optionen schalten, Angaben des Betriebs, Gerätemodus verlassen |
| Daten exportieren und löschen | `export_delete_data` | Sichern, Zurückholen, Exportieren, Monatspaket, «Alles löschen» |

Was jede Person immer darf, ohne Recht: ihre eigenen Stunden, Saldi, Abwesenheiten und ihren Lohn sehen, ihre PIN ändern und «Meine Daten» ausgeben (ADR-0030, Punkt 10). Gründe von Abwesenheiten mit Gesundheitsbezug sieht ausser der Person nur Inhaber:in; kein Profil kann das bekommen (ADR-0030, Punkt 4).

### 2. Gespeichert je Betrieb

- **Profile sind Zeilen** der neuen Tabelle `accessProfiles` des Betriebs (`syncFields`, Name, Stufen je Funktion, heikle Rechte, Herkunft aus einer Vorlage mit deren Fassung). Sie reisen in der Sicherung; eine alte Sicherung ohne die Tabelle gilt als leer (ADR-0017).
- **Ein Profil je Person und Betrieb:** neues optionales Feld `StaffMember.profileId`. Wer zwei Aufgaben hat, bekommt eine Kopie, etwa «Köch:in und Service». So bleiben Stufen vergleichbar (Punkt 4).
- **«Inhaber:in» ist fest:** kein Zeilen-Eintrag, sondern das feste Profil `owner` der Plattform mit allen Stufen auf «verwalten», allen heiklen Rechten und dem Merkmal Inhaber:in. Es lässt sich weder ändern noch löschen.
- **Vorlagen** sind Daten im Code, keine Zeilen. Ein Betrieb übernimmt eine Vorlage als Kopie mit Herkunft; ändert Randen später die Vorlage, bietet der Editor der Kopie die Änderung an und übernimmt sie nie still (wie ADR-0025, Punkt 5). Eine neue Funktion im Register hat in einer Kopie die Stufe ihrer Vorlage, sonst «nichts»; eine ausgeschaltete Funktion behält ihre Stufe.
- **Migration:** `StaffMember.role` bleibt gespeichert und wird nur gelesen. `owner` wird Inhaber:in; `chef`, `cook`, `service` und `purchasing` werden Kopien der Vorlagen Küchenchef:in, Köch:in, Service und Einkauf; `other` wird eine Kopie von Aushilfe. Das läuft in der Dexie-Version von AP-2 und beim Zurückholen einer alten Sicherung (Test mit der eingefrorenen Sicherung vom 23.11.2026). Weil heute nichts Rollen prüft, verliert niemand etwas; AP-2 zeigt danach einmal «Prüfe die Rollen deines Teams».

### 3. Vorlagen der Gastronomie

Stufen: «–» nichts, «S» sehen, «B» bedienen, «V» verwalten. Die Spalten fassen die Funktionen der Module aus ADR-0022, Punkt 6, zusammen; das Paket legt jede Funktion einzeln fest. Allergene sieht jede Vorlage: Wer Gäste bedient, verkauft oder kocht, wird nach ihnen gefragt. Betriebskalender und Erinnerungen sieht jede Vorlage; verwalten tut sie, wer «verwalten» bei der zugehörigen Funktion hat.

| Vorlage | Lager, Artikel | Rezepte | Allergene | Selbstkontrolle | Küche | Einkauf | Speisekarte | Küchenmonitor | Kasse, Belege | Team, Zeit | Zahlen | Laden, Theke | Standplätze |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Inhaber:in (fest) | V | V | V | V | V | V | V | V | V | V | V | V | V |
| Geschäftsführung | V | V | V | V | V | V | V | V | V | V | V | V | V |
| Manager:in | V | V | V | V | V | V | V | V | V | V | V | V | V |
| Küchenchef:in | V | V | V | V | V | V | V | V | B | V | S | V | S |
| Schichtleitung | B | S | S | V | B | B | S | V | B | B | – | B | B |
| Köch:in | S | S | S | B | B | S | S | B | – | B | – | B | B |
| Service | – | – | S | B | – | – | S | B | B | B | – | – | B |
| Verkauf | S | – | S | B | – | – | S | B | B | B | – | B | B |
| Einkauf | V | S | S | B | S | V | – | – | B | B | – | S | – |
| Fahrer:in | – | – | S | B | – | – | – | B | B | B | – | – | – |
| Aushilfe | S | S | S | B | B | – | S | B | B | B | – | B | B |
| Lernende:r | S | S | S | B | B | – | S | B | – | B | – | B | B |

| Vorlage | Löhne sehen | Zahlen und Margen sehen | Kasse sehen | Arbeitszeit anderer korrigieren | Personen und Rollen verwalten | Einstellungen des Betriebs | Daten exportieren und löschen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Inhaber:in (fest) | ja | ja | ja | ja | ja | ja | ja |
| Geschäftsführung | ja | ja | ja | ja | ja | ja | ja |
| Manager:in | – | ja | ja | ja | ja | – | – |
| Küchenchef:in | – | ja | – | ja | – | – | – |
| Schichtleitung | – | – | – | ja | – | – | – |
| alle übrigen | – | – | – | – | – | – | – |

Kennungen der Vorlagen: `management`, `manager`, `head_chef`, `shift_lead`, `cook`, `service`, `counter`, `purchasing`, `driver`, `helper`, `trainee`. «Team, Zeit» mit «bedienen» heisst: selbst stempeln, eigener Plan, eigene Verfügbarkeiten; mit «verwalten»: Plan und Abwesenheiten aller, wer gerade eingestempelt ist. Albans Beispiel entsteht als zwei Kopien von Manager:in: «Manager:in ohne Löhne» wie die Vorlage, «Manager:in mit Löhnen» mit dem Schalter «Löhne sehen». Der Editor schlägt beide vor, sobald jemand Manager:in kopiert.

### 4. Stufen und Weitergabe

Ein Profil A liegt **unter** einem Profil B, wenn A in jeder Funktion höchstens die Stufe von B hat, kein heikles Recht hat, das B fehlt, und nicht gleich B ist. Das Merkmal Inhaber:in zählt dabei als eigenes Recht über allen anderen; darum liegt Geschäftsführung unter Inhaber:in, obwohl sie sonst alles hat.

1. **Niemand vergibt ein Recht, das er selbst nicht hat:** Wer ein Profil anlegt, bearbeitet oder zuweist, kann nur Stufen und heikle Rechte setzen, die sein eigenes Profil hat.
2. **Niemand ändert eine Person mit gleich vielen oder mehr Rechten:** Profil zuweisen, PIN zurücksetzen, Handy einladen oder sperren, austreten lassen geht nur bei Personen, deren Profil unter dem eigenen liegt. Ein Profil bearbeiten oder löschen geht nur, wenn es unter dem eigenen liegt. Profile, die sich nicht vergleichen lassen, zählen nicht als darunter: Eine Manager:in ohne Löhne ändert keine Manager:in mit Löhnen.
3. **Inhaber:innen ändert nur eine Inhaberin oder ein Inhaber:** das Merkmal geben, nehmen und eine Person mit Merkmal ändern.
4. **Mindestens eine Inhaberin oder ein Inhaber bleibt immer:** Ein Befehl, der die letzte aktive Person mit Merkmal entfernt, ändert oder austreten lässt, scheitert mit `not_allowed`. Wer übergeben will, macht zuerst jemand anderen zur Inhaberin oder zum Inhaber.
5. **Niemand ändert sein eigenes Profil.** Alles braucht zusätzlich «Personen und Rollen verwalten». Die Regeln sind reine Funktionen im Kern mit Eigenschaftstests über beliebige Profile (fast-check, wie ADR-0007, Punkt 3).

Beispiele: Manager:in ohne Löhne weist einer Köchin «Schichtleitung» zu, gibt aber niemandem «Löhne sehen». Geschäftsführung ändert Manager:innen, aber keine Inhaberin. Küchenchef:in hat in der Vorlage kein «Personen und Rollen verwalten» und ändert darum keine Rollen.

### 5. Durchgesetzt an der Nahtstelle

- **Jede Operation trägt ihren Zugriff** (R-4): ein Pflichtfeld `access` an `Operation` mit Funktion, nötiger Stufe, nötigen heiklen Rechten und der Angabe, ob die Operation nur eigene Daten berührt. Beispiele: `stock.receive` braucht `stock` mit «bedienen»; eine Korrektur der Zeit einer anderen Person braucht `time_clock` mit «bedienen» und «Arbeitszeit anderer korrigieren»; `settings.deleteAll` braucht «Daten exportieren und löschen». Ohne `access` kompiliert eine Operation nicht. `scopes` bleiben für spätere Zugriffe von aussen (ADR-0005).
- **Geprüft wird an einer Stelle:** `createUseCases` bekommt die wirksamen Rechte der handelnden Person (Profil, eingeschaltete Funktionen, Grenze des Geräts aus Punkt 9) und hüllt jeden Use Case in eine Prüfung. Ein fehlendes Recht ergibt den neuen Fehler `no_access`; die App sagt «Dafür fehlt deiner Rolle ein Recht.» Sie bietet den Einstieg aber gar nicht erst an.
- **Abfragen lassen weg statt abzulehnen,** wo sie zusammenfassen (Cockpit, «Heute», Suche). Beträge einer Klasse, die die Rolle nicht sieht, fehlen in der Antwort und sind als verborgen markiert. Die App zeigt dann nichts, nie «Preis fehlt»: verborgen ist nicht fehlend (ADR-0008).
- **Datenklassen:** Jede Tabelle des Betriebs nennt ihre Funktion und für ihre Felder eine Klasse: `plain`, `amounts`, `wages`, `cash`, `own_person` (Zeilen einer Person), `health`, `guest_contact`, `device_secret`. Dieselbe Angabe dient der Prüfung, den Abfragen und dem Filter beim Senden (Punkt 9).
- **Handelnde Person:** wie heute `actor` aus `meta.currentStaffId`. Person wechseln mit PIN (ADR-0030, Punkt 6). Ohne zweite Person im Team handelt Inhaber:in, und es erscheint keine PIN: Ein Imbiss zu zweit merkt von alledem nichts (ADR-0022, AP-1). Heikle Rechte fragen nach fünf Minuten ohne Eingabe wieder nach der PIN. **Ehrlich:** Auf einem gemeinsamen Gerät ist eine Rolle ein Sichtschutz. Wer das Gerät entsperrt hat, kann die Datenbank lesen (SE-02); die App sagt das bei der PIN und im Datenblatt (ADR-0030). Schutz, der hält, gibt es nur beim Senden: Was ein Handy nie bekommt, kann dort niemand lesen (Punkt 9).

### 6. Arbeitsplatz je Rolle

Der **Arbeitsplatz** ist, was eine Person nach dem Öffnen sieht: Startseite (Cockpit und «Heute»), Leiste unten, «＋ Erfassen», «Mehr». Er entsteht aus Profil und eingeschalteten Funktionen, nie von Hand:

- **Leiste** in jedem Rahmen, genau fünf Ziele ([ADR-0036](0036-bedienmuster-fuenf-ziele-und-einstellungen.md)): zuerst «Heute», die Mitte ist «＋ Erfassen», zuletzt «Mehr». Die zwei wählbaren Ziele füllt die Reihenfolge der Vorlage (`SlotOrder`) mit Einstiegen, die die Rolle sieht; fehlt einer, rückt der nächste nach. Auf dem iPad und im Web stehen dieselben fünf. Die Zeilen Fahrer:in und Aushilfe unten haben noch vier Einträge; AP-2 gleicht sie an.
- **«＋ Erfassen»** zeigt nur Handlungen mit «bedienen». **Cockpit** nur Karten der sichtbaren Funktionen, Beträge nur mit dem heiklen Recht. **«Mehr»** endet immer mit «Mein Bereich»: Plan, Stunden, «Meine Daten», PIN. Der **Gerätemodus** geht vor: Im Modus «Pass» oder «Stempeluhr» zeigt das Gerät den Modus, gleich wer davorsteht (ADR-0022, Punkt 11).

| Vorlage | Startseite zeigt | Leiste unten | «＋ Erfassen» |
| --- | --- | --- | --- |
| Inhaber:in im Imbiss zu zweit | Cockpit wie heute | Heute, Lager, ＋, Rezepte, Mehr | alles |
| Service | offene Bons, Allergene der Karte, meine Schicht | Heute, Bons, ＋, Karte, Mehr | Bon erfassen, Reinigung abhaken |
| Köch:in | Messungen und Aufgaben von heute, was heute abläuft, Produktion | Heute, Aufgaben, ＋, Rezepte, Mehr | Temperatur, Produktion |
| Einkauf | Ablauf, Bestellvorschlag, erwartete Lieferungen | Heute, Lager, ＋, Einkauf, Mehr | Wareneingang, Beleg, Bestellung |
| Manager:in ohne Löhne | Umsatz, Wareneinsatz, Kasse, Stunden des Teams ohne Franken | Heute, Zahlen, ＋, Team, Mehr | alles ausser Lohn |
| Fahrer:in | meine Lieferungen, meine Schicht | Heute, Lieferungen, Mein Plan, Mehr | – |
| Aushilfe | meine Schicht, Aufgaben, Allergene | Heute, Aufgaben, Mein Plan, Mehr | Reinigung abhaken |

Ein Test prüft für jede Vorlage und jede Betriebsart der ersten Kunden: keine Spur einer Funktion mit «nichts» in Leiste, Cockpit, «＋ Erfassen», Suche und Listen (wie der Test aus ADR-0022, Punkt 14).

### 7. Der Editor

Unter «Betrieb › Team › Rollen», nur mit «Personen und Rollen verwalten»:

- **Start aus Vorlagen:** «Neue Rolle» beginnt mit der Wahl einer Vorlage oder einer bestehenden Rolle. Vorlagen sind nur lesbar und tragen «Als neue Rolle übernehmen».
- **Rechte als ruhige Sätze,** je Modul aufklappbar: eine Wahl aus «Nichts», «Sehen», «Bedienen», «Verwalten», darunter der Satz, was das heisst («Sieht den Bestand», «Bucht Wareneingang, Abschreiber und Inventur», «Verwaltet Artikel und Lieferanten»). Ausgeschaltete Funktionen stehen zugeklappt unter «Ausgeschaltet».
- **Heikle Rechte mit Schloss:** eigene Gruppe, je ein Schalter mit Satz («Sieht Löhne»). Einschalten fragt nach: «Wer diese Rolle hat, sieht danach die Löhne aller Personen.» Was die Person nicht vergeben darf, steht da, lässt sich aber nicht wählen: «Diese Stufe kannst du nicht vergeben, weil deine Rolle sie nicht hat.»
- **Vorschau «So sieht Randen für diese Rolle aus»:** Startseite und Leiste unten in klein, für iPhone und iPad, berechnet von derselben Funktion wie der echte Arbeitsplatz (Punkt 6). Darunter, wer die Rolle hat (Kurznamen).
- Löschen geht nur, wenn niemand die Rolle hat. Alle Texte in `messages.ts`, mit «du», ohne Ausrufezeichen.

### 8. Mehrere Betriebe auf einem Gerät

- **Stufe 1:** Wer mehrere Betriebe führt, legt sie auf seinem Gerät als getrennte Betriebe an und wechselt unter «Mehr › Betrieb wechseln». Die Datenbank `randen` hält sie nebeneinander, jede Zeile mit ihrer `businessId`; das Gerät merkt sich den offenen Betrieb in `meta` (`currentBusinessId`), nicht in der Sicherung.
- **Getrennt heisst:** eigene Personen, Profile, PINs, Schlüssel und Sicherung je Betrieb; «Alles löschen» löscht den offenen Betrieb. Kein Verweis und keine Summe über Betriebe (ADR-0025, Punkt 5). Rechte gelten je Betrieb: Wer in Betrieb A Manager:in ist, ist in Betrieb B nichts, solange B keine Person für sie führt. Auf einem Handy erscheint jeder Betrieb, der die Person eingeladen hat, als eigener Betrieb mit eigenem Profil und eigenem Ablauf.
- **Die Übersicht über alle Betriebe einer Firma** kommt erst mit dem Server (Stufe 2, AP-24).

### 9. Handys von Personen: Filter beim Senden

Entscheid E-29 (W14, mit der Korrektur) in Regeln:

- **Gilt für jedes eingeladene Handy** (Punkt 10), auch das eigene Handy der Inhaberin oder des Inhabers. Geräte des Betriebs, die nach ADR-0028 gekoppelt sind, bekommen weiter nur Bons. Derselbe Filter dient später dem Server (ADR-0025, Punkt 6).
- **Zwei Filter:** die Rechte der Person (Punkt 1) und die **Grenze für Handys**. Diese lässt nie durch: `wages`, `amounts`, `cash`, `health`, `device_secret` und Zeilen `own_person` anderer Personen. Ein Handy bekommt also nie Löhne (auch nicht den eigenen), Margen, Einkaufspreise, Umsatz, Kasse, Stunden oder Abwesenheiten anderer und keine Gründe von Abwesenheiten, auch die eigenen nur als «abwesend».
- **Was durchgeht,** ist eine **Lesekopie**: die erlaubten Zeilen ohne die gesperrten Felder, vom Team nur Kurzname und Schichten des Plans. Das Hauptgerät baut sie mit derselben Prüfung wie Punkt 5 und schickt sie über den Datenkanal (ADR-0028, ADR-0033). Was die Rolle verliert, löscht das Handy beim nächsten Verbinden. Beispiel Service: eigener Plan und eigene Stunden, Karte mit Allergenen, offene Bons.
- **Befehle vom Handy:** In Stufe 1 nur Befehle des Küchenmonitors nach ADR-0028, Punkt 4, wenn die Rolle ihn bedient. Stempeln am eigenen Handy, ohne Standort, erst mit E-14 (b); weitere Handlungen nach E-32.
- **Adressen von Gästen** für Fahrer:innen nur nach E-33, nur für die eigene Tour und gelöscht am Ende des Geschäftstags (ADR-0027).

### 10. Einladung per QR-Code

1. **Am Hauptgerät** (ADR-0028, Punkt 5): «Team › Person › Handy einladen», mit «Personen und Rollen verwalten» und nur für Personen unter dem eigenen Profil (Punkt 4). Randen zeigt zuerst den Hinweis aus Punkt 12.
2. **Erster QR-Code «Randen installieren»:** nur die Adresse von Randen. Die Kamera-App öffnet sie in Safari; die Person legt Randen auf den Home-Bildschirm und öffnet es von dort. Ein Randen ohne Betrieb bietet «Einladung lesen» neben «Betrieb einrichten».
3. **Zweiter QR-Code «Einladung»,** gelesen in Randen mit dessen Leser nach Tipp (ADR-0032), weil Safari und die installierte App getrennte Daten haben. Inhalt: Version, Betrieb mit Kennung und Name, öffentlicher Schlüssel des Betriebs, Kennung der Einladung, Person mit Kennung und Kurzname, Profil mit Kennung und Stufen in kurzer Form, Frist des Ablaufs, «gültig bis» der Einladung (10 Minuten), das Angebot der Kopplung mit dem öffentlichen Schlüssel aus ADR-0033, Punkt 3, und die **Unterschrift** des Betriebs über alles davor. Geschätzt rund 1100 Zeichen, ein dichter, aber einzelner Code (Schluss aus der Messung in ADR-0028, nicht gemessen).
4. **Das Handy prüft** Unterschrift, Version und Frist und zeigt: «Imbiss am See lädt dich als Service ein.» mit dem Hinweis und «Annehmen». Dann zeigt es seine Antwort als QR-Code; das Hauptgerät liest sie, prüft, dass die Einladung von ihm stammt, noch gilt und unbenutzt ist, und koppelt. Danach kommt die Lesekopie.
5. **Unterschrift:** ECDSA mit P-256 und SHA-256 über WebCrypto, 64 Byte. Nicht Ed25519, weil es erst ab Safari 17 und Chrome 137 läuft (Kontext) und ältere iPads in Küchen bleiben (Annahme). Beim ersten Scan beweist die Unterschrift nur, dass nichts verändert wurde; dass es der richtige Betrieb ist, zeigt der Ort: Die Person steht neben dem Gerät des Betriebs. Danach nimmt das Handy **nur Unterschriebenes** an: neues Profil, Verlängerung («gültig bis», ADR-0033, Punkt 9) und «Profil löschen». Ein anderes gekoppeltes Gerät kann ein Handy so weder höher stufen noch verlängern.
6. **Ablauf und Sperren** gelten wie ADR-0033, Punkte 8 und 9. Sperren darf, wer «Personen und Rollen verwalten» hat und die Person unter sich. Tritt eine Person aus, sperrt der Löschplan ihr Handy (ADR-0030, Punkt 9).

### 11. Schlüssel des Betriebs

- **Entsteht bei der ersten Einladung,** nicht beim Einrichten: Ein Betrieb ohne Handys sieht nie einen Code. **Er liegt auf dem Hauptgerät,** das die Inhaberin oder der Inhaber bestimmt, als nicht exportierbarer `CryptoKey` in einer Tabelle des Geräts (Vorschlag `deviceKeys`, wie `pairings` ausserhalb von `TABLE_NAMES`). Nie auf einem Handy. Unterschreiben geht nur in Randen und nur für eine Person mit «Personen und Rollen verwalten» nach ihrer PIN.
- **Wiederherstellungscode auf Papier:** Beim Erzeugen zeigt Randen einmal einen Code aus 26 Zeichen (130 Bit, Base32 in Gruppen) und bietet ihn als Formular zum Drucken an (ADR-0026). Aus dem Code leitet Randen mit HKDF-SHA-256 einen Schlüssel ab, verpackt damit den privaten Schlüssel (AES-GCM) und legt die Verpackung mit dem öffentlichen Schlüssel in die Tabelle `businessKeys` des Betriebs. Sie reist in der Sicherung, nützt aber ohne Papier nichts. Danach liegt der Schlüssel nur noch nicht exportierbar auf dem Gerät.
- **Neues Hauptgerät:** Sicherung zurückholen, Code eintippen, Schlüssel ist zurück; die Handys koppeln neu (ADR-0033, Punkt 8). **Code und Gerät verloren:** neuer Schlüssel, alle Handys neu einladen; die alten laufen ab. **Ehrlich:** Wer Sicherung und Code hat, kann im Namen des Betriebs einladen. Der Code gehört an den Ort, wo der Betrieb seine Schlüssel aufbewahrt.

### 12. Datenschutz

- **Ein eigenes Handy ist freiwillig.** Alles geht auch am Gerät des Betriebs; niemand muss sein privates Handy nutzen. Eine Einwilligung ist im Arbeitsverhältnis selten frei ([`../fakten.md`](../fakten.md), OR Art. 328b); Grundlage bleibt der Arbeitsvertrag, das Handy ein Angebot.
- **Hinweis beim Einladen** (DSG Art. 19, DSV Art. 13, in `fakten.md` belegt): wer verantwortlich ist (der Betrieb), wozu, was auf das Handy kommt und was nie, die Frist, was Sperren bewirkt und dass es in Stufe 1 keine Fernlöschung gibt, was der Vermittler sieht und wer ihn betreibt (ADR-0033, Punkt 5), wie die Person selbst löscht. Beispiel: «Auf dieses Handy kommen dein Plan, deine Stunden, die Karte mit Allergenen und offene Bons. Nie Löhne, Zahlen, Kasse oder Stunden anderer. Öffnest du Randen bis 24.12. nicht im WLAN des Betriebs, löscht es diese Daten selbst. Du kannst sie jederzeit löschen.»
- **Datenblatt für Mitarbeitende** (ADR-0030, Punkt 10) bekommt einen Teil «Handys» aus denselben Einstellungen; der Hinweis ist ein Auszug davon. **«Meine Daten»** bleibt am Gerät des Betriebs. Auf dem Handy steht unter «Mehr» immer «Daten dieses Betriebs löschen»; Ablauf und Sperren nach ADR-0033, Fernlöschung erst in Stufe 2 (ADR-0025).

### 13. Plattformfähig gebaut

Nach R-1 bis R-5, R-7 und R-12 (ADR-0035):

| Teil | Ort | Inhalt |
| --- | --- | --- |
| Mechanik | `packages/core/src/platform/access/` | `model.ts` (Stufen, heikle Rechte, Profil, festes Profil `owner`, Datenklassen, Anforderung `access`), `rules.ts` (Vergleich, Weitergabe, wirksame Rechte), `filter.ts` (Prüfung, Weglassen, Grenze für Handys), `workspace.ts` (Leiste aus Kandidaten und Rechten), `contract.ts`, `use-cases.ts`, Port `Signer` für die Unterschrift |
| Tests | `packages/core/test/platform/access/` | Speicher im Arbeitsspeicher, schlanker Seed (Betrieb, zwei Personen), Eigenschaftstests der Regeln, Importgrenze, Texte ohne App-Namen und ohne Wörter der Gastronomie |
| Seiten | `apps/web/src/platform/access/` | Editor, Vorschau, Einladung, `messages.ts` mit neutralen Texten, der App-Name als Platzhalter; WebCrypto-Adapter für `Signer` |
| Gastronomie | `packages/core/src/domain/access-templates.ts`, `domain/data-classes.ts`, `apps/web/src/features/team/messages.ts` | die elf Vorlagen mit Reihenfolge der Leiste, die Datenklassen der Tabellen von Randen, die Namen der Vorlagen |

- **Neutrale Namen** in Kennungen, Tabellen, Ereignissen und Texten der Plattform: Betrieb, Person, Team, Rolle, Arbeitsplatz; nie Küche, Koch, Gast oder Pass. Neue Tabellen `accessProfiles`, `businessKeys`, `invitations`, `memberDevices` an einer Stelle mit Schema und Indizes (R-7); `randen:*` und die Datenbank `randen` bleiben.
- **Ernte:** Liegt AP-2 auf `main`, trägt die bauende Session den Commit im Stand des Masterplans ein (W18). Die Suite übernimmt `platform/access` einmal und ist danach die Quelle; Randen bekommt den Ordner als gestempelte Kopie zurück und ändert ihn danach nur über eine Bitte an die Suite.

### 14. Reihenfolge in AP-2

1. Mechanik in `platform/access` mit Regeln und Eigenschaftstests; Importgrenze.
2. `access` an jeder Operation, Prüfung an `createUseCases`, Weglassen in Abfragen, Fehler `no_access`; Datenklassen der Tabellen.
3. Vorlagen in `domain/`, Tabelle `accessProfiles`, `StaffMember.profileId`, Migration und alte Sicherung.
4. Personen und PIN nach ADR-0030; Gerätemodus verlassen mit der PIN einer Person mit «Einstellungen des Betriebs».
5. Arbeitsplatz: Leiste, Cockpit, «＋ Erfassen», «Mehr» aus den Rechten; Test «keine Spur» je Vorlage.
6. Editor mit Vorschau; Datenblatt nachgeführt.
7. Mehrere Betriebe auf einem Gerät.

Danach, im Paket des Vermittlers (ADR-0033): Schlüssel des Betriebs, Einladung, Lesekopie, Filter beim Senden, Ablauf, Sperren.

## Folgen

- Jede Küche stellt ihre Rollen selbst ein; ein Imbiss zu zweit sieht davon nichts. Der Bildschirm einer Person folgt ihrer Rolle. ADR-0022, Punkt 10, und ADR-0030, Punkt 5, verweisen hierher; die Tabelle der Rollen im Masterplan (Abschnitt 2.7) und die Option `team.wageVisibility` (Abschnitt 2.10) werden durch die Vorlagen ersetzt. ADR-0028 nennt für Handys von Personen dieses ADR.
- Neue Tabellen des Betriebs in der Sicherung; neue Tabelle des Geräts `deviceKeys` ausserhalb der Sicherung; Zeilen in [`../nebenwirkungen.md`](../nebenwirkungen.md) für `meta.currentBusinessId` und `deviceKeys` (SE-02). Glossar: Rollenprofil, Vorlage, Stufe, heikles Recht, Arbeitsplatz, Einladung, Schlüssel des Betriebs, Wiederherstellungscode, Grenze für Handys, Lesekopie.
- Jede neue Operation braucht `access`; die Definition of Done in CLAUDE.md nennt das (ADR-0022, Punkt 16). Mit dem Schlüssel des Betriebs liegt die Wurzel für Stufe 2 bereit (ADR-0025, Weg (b)).

## Alternativen

- **Feste Rollen nach ADR-0022:** verworfen. Albans Manager:in mit und ohne Löhne passt in keine feste Liste (W16).
- **Mehrere Rollen je Person mit weitestem Zugriff, oder Rechte je Person statt Profile:** verworfen. Stufen liessen sich nicht vergleichen, und es gäbe zu viele Schalter ohne Vorschau; eine Kopie mit beiden Aufgaben ist klarer.
- **Alles aufs Handy, die App blendet aus:** verworfen. Ein Handy gehört der Person; nur was nie ankommt, ist geschützt.
- **Ed25519:** verworfen für jetzt (Punkt 10). Wechsel möglich, sobald ältere Geräte keine Rolle mehr spielen; die Version in der Einladung trägt das.
- **Nur der Schlüssel der Kopplung, kein Schlüssel des Betriebs:** verworfen. Dann könnte jedes gekoppelte Gerät Profile ändern, und Stufe 2 hätte keine Wurzel.
- **Schlüssel aus einem Passwort:** verworfen. Ein vergessenes Passwort ist ein verlorener Schlüssel, ein kurzes leicht erraten; der Code auf Papier hat volle Länge.
- **Einladung als Link über einen Messenger:** verworfen. Ein fremder Dienst trüge die Einladung, und wer den Link hat, koppelt an Stelle der Person (ADR-0033, Alternativen).

## Annahmen

- Stufen und heikle Rechte der Vorlagen (Punkt 3), ihre Leisten (Punkt 6) und die Abbildung von `other` auf Aushilfe sind Claudes Wahl.
- Ein Profil je Person und Betrieb genügt.
- Ältere iPads ohne Safari 17 sind in Küchen verbreitet; iOS öffnet Adressen aus der Kamera-App in Safari und trennt dessen Daten von der installierten App. Beides prüft das Paket auf Geräten (ADR-0013).
- Einladung rund 1100 Zeichen, gültig 10 Minuten; Wiederherstellungscode mit 26 Zeichen; PIN für heikle Rechte nach fünf Minuten ohne Eingabe; der Schlüssel des Betriebs entsteht erst mit der ersten Einladung.

## Offen

- **E-11 neu gefasst:** Wer sieht Lohn in den Vorlagen? Empfehlung: fest Inhaber:in, dazu Geschäftsführung; Manager:in und Küchenchef:in nur in einer Kopie mit «Löhne sehen». Alban entscheidet.
- **E-32 [Datenfluss]:** Welche Befehle ein Handy an das Hauptgerät schicken darf. (a) Stufe 1 nur Befehle des Küchenmonitors; (b) jede Handlung, für die die Rolle «bedienen» hat. Empfehlung: (a), nach dem Versuch der Kopplung (b) je Funktion.
- **E-33 [Datenfluss]:** Adressen von Gästen auf dem Handy der Fahrer:innen. (a) nur die eigene Tour, gelöscht am Ende des Geschäftstags; (b) nie, die Adresse steht auf dem Streifen. Empfehlung: (a).
- E-14 (Zeitbuchungen über die Kopplung) bleibt Albans Entscheid; davon hängt Stempeln am eigenen Handy ab.
- Ob Inhaber:in und Geschäftsführung Zahlen auf dem eigenen Handy bekommen sollen: frühestens mit Stufe 2 und einem eigenen Entscheid.
- Der Wortlaut des Hinweises beim Einladen und die Einordnung des Vermittlers nach DSG kommen mit Quelle in `fakten.md` vor dem Bau (ADR-0033, Offen). Ob eine Einladung auch an einem zweiten Gerät des Betriebs entstehen soll, das den Schlüssel nicht hält, klärt die Messung.
