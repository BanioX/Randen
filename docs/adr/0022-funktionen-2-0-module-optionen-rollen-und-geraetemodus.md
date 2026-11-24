# ADR-0022: Funktionen 2.0: Module, Optionen, Rollen und Gerätemodus

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Auftrag (Abschnitt 3, «Funktionen 2.0») und seinen Wünschen vom 23.11.2026, vor allem W6 (Randen als Baukasten aus Modulen) und W7 (erste Kunden: Imbiss, Dönerstand, Pizza-Lieferdienst, dazu die kleine Kaffeebar). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ergänzt:** [ADR-0015](0015-betriebsarten-und-funktionen.md): Die Allergenliste für das Personal zieht in den Kern; «Ausschalten blendet nur aus» bleibt. **Ersetzt** den Rest von [ADR-0014](0014-essentials-and-extras.md), vor allem dessen Regel «Fehlt die Wahl, zeigt Randen alles».
- **Betrifft:** [ADR-0003](0003-three-layers-local-first.md) (Kern ohne Browser), [ADR-0008](0008-computed-not-stored.md) (ausgeblendet rechnet weiter), [ADR-0010](0010-du-in-a-business-product.md) (Wörter), [ADR-0012](0012-facts-with-sources.md) (Richtwerte), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Sicherung), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md), [ADR-0027](0027-kuechenmonitor-und-bons-auf-einem-geraet.md), [ADR-0030](0030-daten-der-mitarbeitenden.md), [ADR-0031](0031-betriebsarten-saison-und-standplaetze.md)
- **Löst:** K-08, K-09, K-10, K-11, K-16, K-34, K-35, K-41 und den Teil von K-33, der `availability` betrifft
- **Gebaut in:** noch nicht. AP-1 baut Register, Migration, Katalog, Umfang und den Rahmen des Gerätemodus; AP-2 die Rollen; jedes spätere Arbeitspaket trägt seine Funktion ins Register ein.

## Kontext

ADR-0015 gibt jeder Küche drei Ebenen: Betriebsart, elf Funktionen und die Ansicht «Erweitert». Der Auftrag verlangt mehr: Jede Funktion lässt sich bis zur einzelnen Option einstellen, Rollen entscheiden, wer was sieht, und ein Gerät kann eine feste Aufgabe haben, etwa als Stempeluhr oder als Pass. Alban denkt Randen als Baukasten aus Modulen (W6). Die ersten Kunden sind kleine Betriebe (W7): Ein Imbiss zu zweit darf nach dem Einrichten nicht mehr sehen als heute.

Was eine Funktion ausmacht, steht heute an fünf Orten:

- die Kennungen in `ModuleIdSchema` (`packages/core/src/model/business.ts:30-42`);
- `PROFILES`, `STARTER_MODULES` und `MODULE_REQUIRES` (`packages/core/src/domain/business-profiles.ts:87-198`);
- Titel und Satz je Funktion (`apps/web/src/features/settings/messages.ts:20-65`);
- `NavItem.modules` (`apps/web/src/app/nav.ts:34-97`);
- rund zwanzig Abfragen von `useModule` in den Seiten.

Der Abgleich mit Code und Doku ergab diese Widersprüche:

- **Neue Kennungen erscheinen ungewollt (K-09).** Ohne Liste gilt mit «Erweitert» jede Kennung (`modulesInUse`, `business-profiles.ts:298-303`), im Kern sogar ohne Ansicht (`hasModule`, `:306-308`). «Anderer Betrieb» schlägt alle vor (`:181`), die Demo schaltet alle ein (`packages/core/src/modules/demo/build.ts:498`). Stempeln oder Küchenmonitor stünden damit bei jedem alten Betrieb. `Business.modules` erlaubt höchstens 20 Einträge (`business.ts:63`, `packages/core/src/modules/lookup/contract.ts:102` und `:123`).
- **Abhängigkeiten wirken nur eine Stufe** (`withRequirements` und `switchModule`, `business-profiles.ts:221-248`). In der Kette «Lohn-Export braucht Stempeln braucht Team» bliebe eine Funktion ohne ihre Grundlage an.
- **Texte im Kern entgehen dem Sprachtest (K-08).** Der Test liest nur `features/*/messages.ts` und `ui/messages*.ts` (`apps/web/src/app/messages.test.ts:5-12`).
- **«ihr» in einer Frage des Auftrags (K-10):** «Wie erfasst ihr heute die Arbeitszeit?» bräche ADR-0010 und den Test (`messages.test.ts:41`).
- **Wörter für Startwerte und Schalter (K-11):** Der Auftrag nennt die Startwerte «Pakete». In Randen wählt der Betrieb einen Umfang und schaltet ein; dafür gibt es eigene Wörter (Punkt 2, E-01).
- **Selbstkontrolle als Modul (K-34).** W6 nennt sie unter den Modulen. Sie ist für jeden Betrieb Pflicht ([`../fakten.md`](../fakten.md), Abschnitt 4.1) und seit ADR-0014 Kern.
- **«Modul» heisst dreierlei (K-35):** der Ordner eines Code-Moduls ([`../../AGENTS.md`](../../AGENTS.md), «Ein Modul»), die Funktion im Code (`ModuleId`) und jetzt Albans Gruppe von Funktionen.
- **Rollen gegen Kern (K-16):** Lohn und Marge nur für einige Rollen hiesse, Teile des Kerns auszublenden, die bisher nichts ausblendet, etwa die Marge im Rezept ([ADR-0016](0016-preisaenderung-durchrechnen.md)).
- **Gerätemodus (K-41):** ein neuer Schlüssel im Speicher des Geräts; eine Web-App kann nicht verhindern, dass jemand sie verlässt.
- **`availability` (K-33, Teil):** Der Auftrag verlangt im Register ein Feld, das heute für jede Funktion «verfügbar» ist (Punkt 13).

## Entscheid

### 1. Sieben Ebenen

| Ebene | Gespeichert | Wer wählt |
| --- | --- | --- |
| Betriebsart | Betrieb | beim Einrichten, später unter «Betrieb › Funktionen» (ADR-0031) |
| Modul | nirgends, es ist eine Gruppe im Register | Der Katalog zeigt Module; ein Tipp schaltet die vorgeschlagenen Funktionen des Moduls ein |
| Funktion | Betrieb (`Business.modules`) | Das Einrichten schlägt vor, jede ist einzeln schaltbar |
| Option | Betrieb (`Business.featureOptions`) | aufklappbar je Funktion im Katalog |
| Rolle | Betrieb (Rollen der Person, Standard im Register) | Inhaber:in |
| Gerätemodus | Gerät (`localStorage`, `randen:device-mode`) | auf dem Gerät; Verlassen mit langem Druck, ab AP-2 mit PIN |
| Ansicht «Erweitert» | Gerät (`randen:extras`, SE-13) | wie heute |

Funktionen entscheiden, was es gibt; Optionen, wie es arbeitet; Rollen, wer es sieht; der Gerätemodus, wofür ein Gerät da ist; die Ansicht, wie tief es zeigt. Ausschalten blendet nur aus: Die Daten bleiben und rechnen weiter, Adressen bleiben erreichbar (ADR-0015).

### 2. Wörter

- **In der App:** «Modul» für die Gruppe, «Funktion» für den Schalter, «Option» für die Feineinstellung, «Umfang» für die Startwerte, «einschalten» für das Tun. Nie «Paket»; weitere Wörter, die in der App nicht vorkommen, führt der Sprachtest (E-01).
- **Im Code:** `FeatureGroupId` für das Modul, `FeatureId` für die Funktion. `ModuleId` bleibt als Alias, solange Code darauf zeigt. Das gespeicherte Feld heisst weiter `Business.modules`, weil Sicherungen es tragen. Die Code-Module in `packages/core/src/modules/` behalten ihren Namen; das Glossar trennt die drei Bedeutungen (K-35).

### 3. Das Register `FEATURE_CATALOG`

Die Datei `packages/core/src/domain/feature-catalog.ts` enthält reine Daten ohne Text. Sie ist die einzige Quelle für Navigation, Einrichten, Katalog-Seite und Tests. Je Eintrag:

| Feld | Inhalt |
| --- | --- |
| `id` | `FeatureId` in snake_case, nie umbenannt |
| `group` | `FeatureGroupId`, das Modul |
| `core` | `true` für Teile des Kerns: nie schaltbar |
| `requires` | harte Abhängigkeiten, über alle Stufen aufgelöst, beim Ein- und beim Ausschalten |
| `uses` | weiche Abhängigkeiten: Die Funktion nutzt sie, wenn sie an sind |
| `options` | Liste `{ key, type, default, values?, detailed }`; `key` in camelCase |
| `roles` | Zugriff je Rolle: `all`, `work` oder `none` (Punkt 10) |
| `suggest` | je Betriebsart `on`, `answer` oder `off`, dazu die Antworten, die einschalten |
| `detailed` | Kennungen der Teile, die nur «Erweitert» zeigt |
| `stage` | `local` oder `server`; heute stehen nur gebaute Funktionen mit `local` im Register |
| `availability` | heute immer `available` (Punkt 13) |

- `FeatureIdSchema` entsteht aus dem Register. Kennungen werden nur angehängt, nie umbenannt oder entfernt, weil alte Zeilen und Sicherungen sie tragen.
- `requires` ersetzt `MODULE_REQUIRES`; `STARTER_MODULES` und die Funktionen in `PROFILES` ziehen nach `suggest`. Die Bezeichnungen der Betriebsarten ziehen nach `messages.ts` (TD-04, ADR-0031).
- `NavItem.modules` bleibt in der Navigation. Ein Test prüft, dass jede Kennung dort im Register steht.
- Jedes Arbeitspaket trägt seine Funktion selbst ein, wenn es sie baut. Das Register enthält nie eine Funktion ohne Seiten.

### 4. Texte nur in `messages.ts`

Name, ein Satz und «Was du danach siehst» je Funktion, Name und Satz je Modul und Name je Option stehen in `apps/web/src/features/settings/messages.ts` unter `catalog.functions`, `catalog.groups` und `catalog.options` (K-08). Ein Test verlangt für jede Kennung des Registers alle Texte und prüft sie auf «du», «ss», Ausrufezeichen und die ganzen Wörter aus der Liste zu E-01 (im Test und im Masterplan, Abschnitt 2.1). Die Liste prüft `apps/web/src/app/messages.test.ts` in allen Textkatalogen, mit allen Formen der Wörter (Mehrzahl, Verb); «Paket» allein prüft er nur in `catalog.*`. «Monatspaket» bleibt erlaubt, weil der Test ganze Wörter vergleicht.

### 5. Der Kern

Kennung des Moduls `core`, Satz «Was jede Küche braucht, immer dabei.»

| Teil | Kennung | Inhalt | Stand |
| --- | --- | --- | --- |
| Heute | `today` | Cockpit, Liste «Heute», «＋ Erfassen», Suche | besteht |
| Lager | `stock` | Wareneingang, Ablauf, Abschreiber, Inventur, Journal | besteht |
| Artikel und Lieferanten | `articles` | Stammdaten, Preisverlauf | besteht |
| Rezepte | `recipes` | Wareneinsatz, Marge, Preisänderung, Varianten (AP-14) | besteht, erweitert |
| Allergene | `allergens` | Allergenliste für das Personal, Allergen-Aushang für die Theke | zieht in AP-1 aus `menu_card` |
| Selbstkontrolle | `haccp` | Temperaturen, Reinigungsplan, Bericht, Umfang «einfach», «üblich», «ausführlich» | besteht, erweitert in AP-17 |
| Betriebskalender | `calendar` | Öffnungstage, Ruhetage, Betriebsferien, Saison | neu in AP-17 |
| Erinnerungen | `reminders` | Liste «Heute», Kalenderdatei, Zahl am App-Symbol ([ADR-0024](0024-erinnerungen-ohne-server.md)) | neu in AP-8 |
| Daten des Betriebs | `data` | Sichern, Zurückholen, Importieren, Exportieren, Alles löschen | besteht, Import in AP-9 |

- **Nie schaltbar und nie an `availability` gebunden** (E-02, K-34). Ein Test prüft für jede Kern-Kennung `core: true` und `available`. Die Selbstkontrolle ist für jeden Betrieb Pflicht ([`../fakten.md`](../fakten.md), Abschnitt 4.1), die Allergene muss jeder Betrieb kennen und angeben können (Abschnitt 1.2), und Sichern, Zurückholen, Exportieren und Löschen sind ein Recht der Person (ADR-0006, Punkt 3).
- **Allergene ziehen in den Kern.** Die Allergenliste für das Personal liegt heute unter `menu/:cardId/allergens` (`apps/web/src/features/menu/routes.tsx:14`) und erscheint nur mit `menu_card`. Sie und der Aushang für die Theke gehören künftig zu `allergens`. `menu_card` behält Karten, Wochenmenü, Gästeansicht, Export und das Thekenschild.
- **Ohne eigene Kennung** gehören zum Kern: die Dokument-Ansicht mit dem Drucken ([ADR-0026](0026-dokument-ansicht-vor-dem-drucken.md)), der Rahmen des Gerätemodus und der Geschäftstag (ADR-0027). Varianten von Gerichten sind Teil der Rezepte, ohne Schalter (AP-14). Am Stand heisst `recipes` «Angebot» (ADR-0031).

### 6. Module und Funktionen

| Modul | Kennung | Funktionen | Neu in |
| --- | --- | --- | --- |
| Küche | `kitchen` | `production`, `planning`, `meals`, `dispatch`, `places` | bestehen; `dispatch` gebaut spätestens in AP-18 |
| Einkauf | `purchasing` | `market`, `ordering` | bestehen |
| Speisekarte und Gäste | `guests` | `menu_card`, `guest_media` | `guest_media` in AP-11 |
| Küchenmonitor | `guest_orders` | `kitchen_display`, `guest_delivery` | AP-13 |
| Kasse und Belege | `books` | `cash_book`, `vouchers`, `month_package` | AP-16 |
| Team und Zeit | `team_time` | `team`, `time_clock`, `roster`, `absences`, `payroll_export` | `team` besteht; AP-2 bis AP-6 |
| Selbstkontrolle | `self_check` | `checklists`, `handover`, `trainings` | AP-7 |
| Zahlen | `figures` | `sales`, `numbers` | bestehen; Seiten in AP-0 und AP-10 |
| Standplätze und Bewilligungen | `stands` | `pitches`, `permits` | AP-17 |
| Laden und Theke | `shop_counter` | `preorders`, `counter_sales`, `packed_labels`, `cutting`, `bake_plan` | AP-18 |

Mit dem Kern sind es elf Module: 9 Teile im Kern und 31 schaltbare Funktionen, davon 11 bestehende aus ADR-0015 und 20 neue. Die elf Funktionen von ADR-0015 behalten ihre Kennung. Das Modul «Selbstkontrolle» enthält nur, was über die Pflicht hinausgeht; die Pflicht ist `haccp` im Kern. Belege und Lieferscheine lesen, Barcode und QR-Rechnung sind Optionen von `stock` und `vouchers`, keine eigenen Funktionen (AP-9).

Dienste mit Server (Stufe 2) sind nie Teil des Kerns. Sie bekommen ein eigenes Modul, Vorschlag «Geräte und Netz» (`network`) mit `sync`, `push` und `locations` und `stage: server`, und kommen erst mit ihrem Paket ins Register (Punkt 3, ADR-0025).

### 7. Abhängigkeiten über alle Stufen

- **Hart (`requires`):** `dispatch` → `production`; `guest_delivery` → `kitchen_display`; `time_clock`, `roster`, `absences`, `trainings` → `team`; `payroll_export` → `time_clock` → `team`; `packed_labels`, `bake_plan` → `production`.
- **Weich (`uses`):** Der Küchenmonitor nutzt Speisekarte, Verkäufe und Kassenbuch; Kasse und Belege nutzt Einkauf, Zahlen und den Lohn-Export; der Dienstplan nutzt Stempeln, Abwesenheiten und Zahlen; der Backplan nutzt Auslieferung, Vorbestellungen und Verkäufe; Bilder für Gäste nutzt Speisekarte und Standplätze.
- Kasse und Belege braucht hart nur den Kern. Kein Modul braucht hart «Zahlen».
- `withRequirements` und `switchModule` rechnen die ganze Kette: Einschalten zieht mit, was gebraucht wird, Ausschalten nimmt alles mit, was direkt oder über andere darauf baut. Ein Test prüft, dass die Liste nach jedem Schalten abgeschlossen ist. Der Katalog zeigt «braucht Team» und sagt vor dem Ausschalten, was mitgeht.

### 8. Optionen

- **Gespeichert** am Betrieb in `Business.featureOptions`, optional, je Funktion ein Objekt `key → Wert`. Was fehlt, gilt mit dem Standard des Registers. Ein Wert, der nicht passt, gilt als Standard, und der Katalog zeigt «Standard»; nichts bricht. Unbekannte Schlüssel bleiben beim Schreiben erhalten, damit eine Einstellung einer neueren Version nicht still verloren geht.
- **Typen:** `boolean`, `enum`, `number`, `minutes`, `rappen`, `time`, `list`. Beträge in Rappen (ADR-0004), Dauern in ganzen Minuten, Uhrzeiten als Zürcher Zeit `HH:MM`.
- **«Erweitert»:** Eine Option mit `detailed` zeigt der Katalog nur in der Ansicht «Erweitert»; sie gilt trotzdem.
- **Richtwerte:** Zahlen ohne Quelle, etwa Zielzeiten am Pass oder die Schwelle der Kassendifferenz, heissen in der App «Richtwert» und sind änderbar (ADR-0012).
- **Beispiel `time_clock`:** `pin` (an ab 3 Personen), `breaks` (`clock`, `auto_rule`, `none`; Standard `clock`), `rounding` (nur `none`, ADR-0023), `selfCorrection` (Standard aus). Die Optionen aller neuen Funktionen mit Standard und Abweichung je Betriebsart stehen im Masterplan; jedes Arbeitspaket übernimmt sie ins Register.

### 9. Umfang

| Umfang | Kennung | Setzt |
| --- | --- | --- |
| Schlank | `lean` | nur die Funktionen, die die Betriebsart mit «an» vorschlägt; Optionen auf dem kleinsten Wert, Selbstkontrolle «einfach» |
| Üblich | `usual` | den Vorschlag aus Betriebsart und Antworten (heute `proposeSetup`) |
| Alles | `all` | jede Funktion der Stufe `local` |
| Eigene Auswahl | `custom` | erscheint, sobald ein Schalter vom gewählten Umfang abweicht |

Ein Umfang setzt nur Startwerte; danach lässt sich alles einzeln schalten. Er wird nicht gespeichert: Die Seite erkennt aus den Schaltern, welcher Umfang passt, und zeigt sonst «Eigene Auswahl». «Anderer Betrieb» bekommt «Üblich», nicht alle Funktionen (K-09). Jede Demo nennt ihre Funktionen ausdrücklich.

### 10. Rollen

- **Rollen** (`StaffRole`): heute `owner` (Inhaber:in), `chef` (Küchenchef:in), `cook` (Köch:in), `service`, `purchasing` (Einkauf), `other` (Andere); neu in AP-2 `counter` (Verkauf), `driver` (Fahrer:in), `helper` (Aushilfe), `trainee` (Lernende:r). Eine Person kann mehrere Rollen haben (`StaffMember.roles`); es gilt der weiteste Zugriff.
- **Zugriff:** `all` heisst sehen, bedienen, Beträge und Einstellungen; `work` heisst mitarbeiten ohne Lohn, Marge, Kassenstand und Einstellungen; `none` blendet aus wie eine ausgeschaltete Funktion.
- **Standard je Modul** (im Register, Feld `roles`):

| Modul | owner | chef | cook, trainee | service | counter | driver | helper | purchasing | other |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kern | all | all | work | work | work | work | work | work | work |
| Küche | all | all | work | none | none | none | work | work | work |
| Einkauf | all | all | work | none | none | none | none | all | none |
| Speisekarte und Gäste | all | all | work | work | work | none | work | none | work |
| Küchenmonitor | all | all | work | work | work | work | work | none | work |
| Kasse und Belege | all | work | none | work | work | work | work | work | none |
| Team und Zeit | all | work | work | work | work | work | work | work | work |
| Selbstkontrolle | all | all | work | work | work | work | work | work | work |
| Zahlen | all | all, Personalkosten nach E-11 | none | none | none | none | none | none | none |
| Standplätze und Bewilligungen | all | all | work | work | work | work | work | work | work |
| Laden und Theke | all | all | work | none | work | none | work | work | none |

- **Inhaber:in sieht immer alles** (K-16). Die Zeile `owner` lässt sich nicht ändern; jede andere Zelle ändert der Betrieb. Jede Person sieht ihre eigenen Stunden, Saldi und ihren eigenen Lohn. Lohnbeträge sieht nur `owner`, Küchenchef:in nach Freigabe (E-11, ADR-0030). `work` in «Team und Zeit» heisst: eigene Stempelungen, eigener Plan, eigene Saldi.
- **Ausblenden wie eine Funktion:** Eine Rolle ohne Zugriff sieht keine Einstiege; die Daten rechnen weiter (ADR-0008). Beträge liefern die Use Cases einer Rolle ohne Recht nicht aus. Geprüft wird an der Nahtstelle `createUseCases` (`packages/core/src/application/index.ts:25`); die `scopes` der Schnittstelle (`packages/core/src/contract/operation.ts:5-19`), die heute niemand prüft, bekommen Rechte für Team, Zeit, Lohn und Kasse. Eine Adresse öffnet weiter, zeigt aber nur, was die Rolle sehen darf.
- **Person wechseln** braucht ab AP-2 die PIN. Die PIN ist ein Sichtschutz, keine Verschlüsselung, und die App sagt das (ADR-0030).

### 11. Gerätemodus

- **Werte:** `normal` («Normal»), `pass` («Pass», Küchenmonitor im Vollbild, ab AP-13), `clock` («Stempeluhr», ab AP-3). AP-1 baut den Rahmen und `normal`. Ein Modus, dessen Funktion aus ist, wird nicht angeboten.
- **Gespeichert** im `localStorage` unter `randen:device-mode`, nicht in der Sicherung, mit einer neuen Zeile in [`../nebenwirkungen.md`](../nebenwirkungen.md) (K-41). Der Modus ist die Aufgabe des Geräts, keine Betriebsdaten, wie die Ansicht (SE-13).
- **Rahmen** ohne `AppShell`, wie die Gästeansicht (`guestRoutes`, `features/menu/routes.tsx:19-25`). Adressen: `/pass` (Pass), `/pass/pickup` (Abholanzeige) und `/clock` (Stempeluhr). Die Dokument-Ansicht `/document` hat einen eigenen Kopf mit Zurück und Teilen (ADR-0026).
- **Verlassen** mit langem Druck von 2 Sekunden auf «Verlassen», ab AP-2 zusätzlich mit der PIN einer Rolle mit `all`. Eine Web-App kann nicht verhindern, dass jemand sie schliesst; das kann «Geführter Zugriff» auf dem iPad, und die App erklärt den Weg dorthin.
- Zwei Fenster auf demselben Gerät teilen den Modus. Die Abholanzeige ist darum eine eigene Adresse, kein Modus.

### 12. Ansicht «Erweitert»

Sie bleibt pro Gerät (`randen:extras`, `apps/web/src/app/view.ts`), wie ADR-0015 sie festlegt, und zeigt die Tiefe, nicht die Funktionen. Das Feld `detailed` im Register nennt die Teile, die nur «Erweitert» zeigt; ein Test prüft, dass jede Stelle mit `useDetailed` dort genannt ist. Die heutige Ausnahme (Journal und Bewegungen eines Artikels in jeder Ansicht, AGENTS.md) steht ehrlich im Register.

### 13. `availability`

Jeder Eintrag im Register hat das Feld `availability`, und es ist heute für jeden Eintrag `available`. Kein Teil der App zeigt es. Ein Test prüft, dass jeder Eintrag `available` ist und dass Kern-Teile nie einen anderen Wert bekommen. Auch die Funktionen des Moduls `self_check` (`checklists`, `handover`, `trainings`) bleiben immer `available`; derselbe Test prüft das. Code, Kommentare, Texte und Commits beschreiben das Feld nur als Feld des Registers. Ein anderer Wert braucht ein eigenes ADR, das Alban entscheidet.

### 14. Migration

- **`LEGACY_MODULE_IDS`** sind die elf Funktionen von ADR-0015, eingefroren. Ein Betrieb ohne Liste hat diese elf, wenn das Gerät «Erweitert» zeigt, sonst `STARTER_MODULES`; `hasModule` im Kern liest ohne Liste die elf. Keine Liste heisst nie «alles im Register» (K-09).
- **`max(64)`** statt `max(20)` an allen drei Stellen (`business.ts:63`, `lookup/contract.ts:102` und `:123`).
- **`Business.featureOptions`** ist optional; ein alter Betrieb hat überall den Standard. Neue Felder am Betrieb sind optional, weil Dexie alte Zeilen ungeprüft liefert und erst ein Befehl sie neu prüft.
- **«Anderer Betrieb»** und die **Demo** schalten nicht mehr `MODULE_IDS` ein (Punkt 9).
- **Sicherung:** Eine Sicherung vom 23.11.2026 im Format v1 muss sich nach AP-1 zurückholen lassen (eingefrorene Testdatei aus AP-0). Wie eine ältere Version eine neuere Sicherung meldet, bleibt U-05 in [`../fehler.md`](../fehler.md).
- **Tests:** alter Betrieb ohne Liste, alter Betrieb mit Liste, alte Sicherung; ein Imbiss zu zweit ist nach dem Einrichten so schlank wie heute; eine ausgeschaltete oder für die Rolle verborgene Funktion erscheint nicht in Navigation, Cockpit, «＋ Erfassen», Suche, Listen und Demo.

### 15. Einrichten: die Fragen zum Team

Die Frage des Auftrags heisst in der App «Wie erfasst du heute die Arbeitszeit deines Teams?» mit den Antworten «Auf Papier», «Mit einer Tabelle», «Gar nicht» und «Mit einem anderen Programm» (K-10; ohne «Excel» und «System»). Dazu kommt «Arbeitet dein Team in Schichten?». Beide stehen auf dem Bildschirm «Dein Team», nur bei drei oder mehr Personen und erst, wenn `time_clock` im Register steht (AP-3). «Mit einem anderen Programm» lässt `time_clock` aus, «Schichten: nein» lässt `roster` aus. AP-1 legt die Regel an; ADR-0031 ordnet die übrigen Fragen.

### 16. Definition of Done

AP-1 ergänzt die Definition of Done in CLAUDE.md: Jede neue Funktion hat eine Kennung im Register mit Modul, Abhängigkeiten, Optionen, Rollen, «Erweitert»-Teilen, Stufe und `availability`; ihre Texte stehen in `messages.ts`; der Test «keine Spur, wenn aus» deckt sie ab; die Migration alter Betriebe und Sicherungen ist geprüft.

## Folgen

- Eine Funktion entsteht an einem Ort. Navigation, Einrichten, Katalog und Tests lesen dasselbe Register; das Register löst die Tabelle der Funktionen in ADR-0015 ab, die Vorschläge je Betriebsart regelt ADR-0031.
- «Betrieb › Funktionen» (`apps/web/src/features/settings/FeaturesPage.tsx`, heute 104 Zeilen mit einer flachen Liste) wird ein Katalog mit Modulen, Suche, Karten, «Was du danach siehst», aufklappbaren Optionen und sichtbaren Abhängigkeiten.
- Neue Zeile in `nebenwirkungen.md` für `randen:device-mode`; das Glossar bekommt Modul, Funktion, Option, Umfang, Rolle und Gerätemodus; AGENTS.md, Abschnitt «Funktionen und Ansicht», wird nachgeführt.
- Rollen auf einem gemeinsamen Gerät ohne Konto sind ein Sichtschutz. Wer das Gerät entsperrt hat, kann die Datenbank lesen (SE-02). Das steht in der App bei der PIN (ADR-0030).
- Eine Rolle ohne Recht sieht im Rezept keine Marge. Die Marge rechnet trotzdem weiter und erscheint für Inhaber:in unverändert (ADR-0008, ADR-0016).

## Alternativen

- **Selbstkontrolle als Modul, wie W6 sie nennt:** verworfen (E-02). Ein Betrieb ohne dieses Modul verlöre eine Pflicht.
- **Texte im Register und den Sprachtest auf den Kern erweitern:** verworfen. Texte gehören nach `messages.ts` (AGENTS.md, regeln.md); Bezeichnungen im Kern sind schon eine Schuld (TD-04).
- **Neue Form `features: { id: { on, options } }` statt `modules`:** verworfen. Sie bräche alte Sicherungen und jeden Leser von `Business.modules`; eine Liste plus `featureOptions` reicht.
- **«Keine Liste heisst alles» behalten:** verworfen (K-09). Jede neue Funktion erschiene ungefragt bei alten Betrieben.
- **Rechte nur über `scopes`, ohne Ausblenden:** verworfen. Eine Köchin oder ein Koch sähe Einstiege, die nichts zeigen. Beides zusammen ist ruhiger und ehrlicher.
- **Gerätemodus am Betrieb speichern:** verworfen. Er ist die Aufgabe eines Geräts; das Tablet am Pass und der Rechner im Büro gehören zum selben Betrieb.

## Annahmen

- Die Allergenliste und der Aushang gehören in den Kern, nicht zur Speisekarte. Varianten sind Teil der Rezepte, ohne Schalter.
- Rezepte und Betriebskalender sind Kern; Standplätze und Bewilligungen sind ein eigenes Modul; «Laden und Theke» ist ein eigenes Modul mit Zerlegen und Backplan.
- Kasse und Belege braucht hart nur den Kern.
- Die Rollen-Standards der Tabelle in Punkt 10, der Schlüssel `randen:device-mode`, der lange Druck von 2 Sekunden und die Grenze 64 sind Claudes Wahl.
- Der Umfang wird nicht gespeichert; die Seite erkennt ihn aus den Schaltern.
- Hat eine Person mehrere Rollen, gilt der weiteste Zugriff.

## Offen

- E-01 (Wörter des Baukastens), E-02 (Kern nie an `availability` gebunden) und E-11 (wer Lohn sieht) entscheidet Alban.
- Ob Küchenchef:in die Rollen anderer Personen ändern darf, legt AP-2 fest; Standard ist nein.
