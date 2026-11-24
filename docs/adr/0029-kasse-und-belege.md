# ADR-0029: Kasse und Belege: Kassenbuch, Belege mit Bild, Monatspaket

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Claude, nach Albans Auftrag (AP-10: Tagesabschluss der Kasse als Datei, «Die Person bringt die Datei selbst, es gibt keine Anbindung») und seinen Wünschen vom 23.11.2026, vor allem W8 («Gastronomen haben oft kein Dashboard und müssen manuell quittungen zählen») und W7 (erste Kunden: Imbiss, Dönerstand, Pizza-Lieferdienst, kleine Kaffeebar). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ergänzt:** [ADR-0011](0011-no-partner-integrations.md) (Datei-Import ist keine Anbindung), [ADR-0004](0004-money-units-and-prices.md) (Bargeld in Rappen), [ADR-0007](0007-stock-ledger.md) (dasselbe Muster für das Kassenbuch), [ADR-0008](0008-computed-not-stored.md) (Kassenbestand und Umsatz werden berechnet)
- **Betrifft:** [ADR-0006](0006-data-stays-on-the-device.md) (das Monatspaket verlässt das Gerät nur durch die Person), [ADR-0012](0012-facts-with-sources.md) (Recht mit Quelle), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Bilder in der Sicherung), [ADR-0019](0019-drucken-und-sichern-ueber-pdf-und-teilen.md) (`share-file.ts`), [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Modul `books`), [ADR-0026](0026-dokument-ansicht-vor-dem-drucken.md) (Stile «Übersicht» und «Streifen»), [ADR-0027](0027-kuechenmonitor-und-bons-auf-einem-geraet.md) (Bons und Geschäftstag), [ADR-0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) (Kasse und Belege gehen nicht über die Kopplung), [ADR-0032](0032-erkennung-auf-dem-geraet.md) (Belege lesen)
- **Löst:** K-14
- **Gebaut in:** noch nicht. AP-16 «Kasse und Belege»; der Datei-Import in AP-9 (Listen), AP-10 (Tagesabschluss einer Kasse) und AP-18 (Waagenbericht).

## Kontext

Viele Wirt:innen haben keinen Überblick: Sie zählen Quittungen und Ware von Hand, die Buchhaltung ist mühsam (W8). Für einen Imbiss oder einen Dönerstand mit viel Bargeld ist ein Kassenbuch mit täglichem Kassensturz keine Kür. Was Behörden und Gerichte verlangen, steht mit Quelle in [`../fakten.md`](../fakten.md), Abschnitt «Buchführung, Kasse und Mehrwertsteuer»: wer wie Buch führt, wie lange Belege aufbewahrt werden, was ein Kassenbuch enthält, dass eine Kasse nie einen Minusbestand zeigen darf, welche Sätze und Methoden der Mehrwertsteuer es gibt und unter welchen Bedingungen ein elektronischer Beleg das Papier ersetzt.

Was es heute gibt:

- **Verkauf:** `SaleSchema` besteht (`packages/core/src/model/sales.ts:18-31`, mit «Umsatz ohne Rezept»), das Modul hat aber keine Befehle (`packages/core/src/modules/sales/contract.ts:4`). Ein echter Betrieb kann heute keinen Umsatz erfassen; die Verweise führen ins Leere (TD-44, F-30). Die Zahlen zeigen Tage ohne Verkauf schon als unvollständig (`packages/core/src/modules/numbers/contract.ts:70-79`).
- **Einkauf im Markt mit Beleg** ist gebaut: `shopping.record` (`packages/core/src/modules/purchasing/contract.ts:557-595`) mit Belegtotal, Depot, Rabatt, Privatem, «nicht an Lager» und einem Foto. Der Wareneinsatz in den Zahlen ist Verbrauch aus dem Lager-Ledger (`costOfGoods`, `packages/core/src/domain/meals.ts:42`).
- **Fotos** liegen als Data-URL von höchstens 1280 px in IndexedDB (`apps/web/src/ui/photo.ts:7-9`, `PhotoSchema` in `packages/core/src/model/primitives.ts:67-70`, TD-03). Für einen langen Kassenzettel, der zehn Jahre lesbar bleiben soll, ist das zu klein.
- **Teilen** gibt genau eine Datei weiter (`shareOrDownload`, `apps/web/src/ui/share-file.ts:128`); ein ZIP gibt es nicht.
- **Rettich** liest Belege mit Texterkennung auf dem Gerät und speichert nie Foto, PDF oder Rohtext (Rettich-ADR-0028): Auf einem privaten Bon stehen Karten- und Kundennummern, und ein Haushalt muss nichts aufbewahren. Ein Betrieb muss.

Widerspruch aus dem Abgleich:

- **K-14:** ADR-0011 führt den «Import des Tagesabschlusses einer Kasse» unter «Später möglich (Albans Entscheid)», und CLAUDE.md erlaubt bei Kasse, Lieferanten und Bestellsystemen «nur von Hand oder als Export». Der Auftrag verlangt in AP-9 einen Import von Listen und in AP-10 den Tagesabschluss einer Kasse als Datei.

## Entscheid

### 1. Was Randen ist und was nicht

Randen ist ein **Vorsystem**: Es führt Kassenbuch, Tagesabschlüsse und Belege und bereitet jeden Monat ein Paket für die Treuhand vor. Randen ist **keine Buchhaltung, kein Kassensystem, keine MWST-Abrechnung und kein Archiv**. Massgebend bleiben die Belege und die Treuhand.

- Diese Wörter kommen nie als Versprechen in die App, in Demo-Daten oder Commits: «Buchhaltung» als Name einer Funktion, «Archiv», «revisionssicher», «rechtssicher», «unveränderbar», «MWST-Abrechnung», «Kassensystem», «Quittung» für etwas, das Randen erstellt, und jeder Satz, nach dem das Papier weg darf.
- Erlaubt und genau: «Kasse und Belege», «Kassenbuch», «Tagesabschluss», «Beleg», «Ausgabe», «Monatspaket für deine Treuhand», «Vorschau», «Richtwert».
- Ein Test prüft die Textkataloge auf diese Wörter. Erlaubt sind sie nur in festen Sätzen, die sie verneinen oder nach der Buchhaltung der Person fragen, etwa «Randen ersetzt keine Buchhaltung.» und «Wer macht deine Buchhaltung?» (Liste im Test).
- Warum kein Archiv: Belege auf einem veränderbaren Träger brauchen nach `fakten.md` ein Verfahren für die Unversehrtheit, einen unverfälschbaren Zeitstempel und Protokolle. Eine Datenbank auf einem Telefon mit der Uhr des Geräts bietet das nicht.

### 2. Das Modul `books`

Drei Funktionen im Register (ADR-0022): `cash_book` (Kassenbuch und Tagesabschluss), `vouchers` (Belege), `month_package` (Monatspaket). Hart braucht das Modul nur den Kern; es nutzt Einkauf (Ware an Lager), Zahlen und Team und Zeit (`lohn.csv`), wenn sie an sind. Optionen und Standards stehen in ADR-0022 und im Masterplan (Abschnitt 2.10), darunter `register`, `counting`, `payments`, `float`, `differenceThreshold`, `driverCash`, `tipsPot`, `blindCount`, `readText`, `keepImage`, `toStock`, `expenseKinds`, `images` und `csvSeparator`.

### 3. Das Kassenbuch als Ledger

Nach dem Muster von ADR-0007: Jede Bewegung von Bargeld ist eine Zeile (`CashEntry`, Tabelle `cashEntries`), nur angefügt, nie geändert.

| Art in der App | Kennung (Vorschlag) | Woher |
| --- | --- | --- |
| Anfangsbestand | `opening` | beim ersten Zählen |
| Bareinnahme | `cash_in` | aus dem Tagesabschluss |
| Barausgabe | `cash_out` | aus einem Beleg, bar aus der Kasse |
| Abschöpfung | `skim` | Geld in Tresor oder Bank |
| Einlage | `deposit` | Wechselgeld von der Bank, Geld von der Inhaberin |
| Entnahme privat | `private_withdrawal` | Geld für die Inhaberin |
| Fahrerkasse | `driver_float`, `driver_settlement` | Wechselgeld an Fahrer:innen, Abrechnung am Schichtende |
| Trinkgeld | `tips` | eigener Topf, nur mit `tipsPot`; nie Umsatz |
| Kassendifferenz | `difference` | gezählt minus erwartet |
| Korrektur | `correction` | Gegenbuchung mit Grund und Person |

- **Je Zeile:** Geschäftstag, Zeitpunkt (ISO-UTC), Person, Betrag in Rappen mit Vorzeichen (ADR-0004), Verweis auf Beleg oder Abschluss, Notiz, Prüfsumme.
- **Bestand berechnet:** Der Kassenbestand ist die Summe der Zeilen und wird nie gespeichert (ADR-0008).
- **Prüfkette:** Jede Zeile trägt SHA-256 über ihren Inhalt und die Prüfsumme der vorigen Zeile, berechnet über einen Port des Kerns (ADR-0003). Eine nachträgliche Änderung in der Datei des Monatspakets wird damit sichtbar. Gegen jemanden, der die Datenbank des Geräts bearbeitet, schützt das nicht, und Randen behauptet es nicht.
- **Kein Minussaldo:** Eine Barausgabe oder Entnahme, die den Bestand unter null drückt, bucht Randen nicht. Die App fragt nach der fehlenden Einlage («Woher kam das Geld? Bankbezug oder Einlage»).
- **Korrektur als Gegenbuchung:** Eine falsche Zeile bleibt stehen; eine neue Zeile hebt sie mit Grund und Person auf. Nichts wird überschrieben oder gelöscht.

### 4. Tagesabschluss

Zwei Fälle, gewählt mit der Option `register`:

| | Mit Kassensystem (`system`) | Offene Kasse (`open`) |
| --- | --- | --- |
| Umsatz | vom Z-Bon des Kassensystems: Total, je MWST-Satz, je Zahlart, getippt oder als Datei (Punkt 9) | aus der Zählung, dazu Karte, TWINT und Plattform vom Abschluss der Terminals |
| Zählung | prüft: Differenz = gezählt minus erwartet | ergibt die Bareinnahme; eine Differenz gibt es nicht |

- **Ablauf in unter einer Minute** (Ziel zum Messen): Kasse zählen nach Noten und Münzen (`counting` `denominations`; die Liste kommt mit Quelle nach `fakten.md`) oder nur das Total (`total`); Karte, TWINT und Plattform eintippen; Wechselgeld für morgen bestätigen (vorbelegt mit gestern), der Rest ist die Abschöpfung; Ergebnis ansehen und «Abschliessen». Erst dann entstehen Buchungen.
- **Differenz ruhig:** «Differenz CHF −2.40. Gezählt CHF 612.40, erwartet CHF 614.80.» in Onyx, mit Vorzeichen und Wort, nie in Zinnober; eine kleine Differenz ist kein Fehler ([`../regeln.md`](../regeln.md), C.3). Der Grund ist freiwillig. Die Differenz wird als Zeile `difference` gebucht; nichts wird still angeglichen. Über der Schwelle `differenceThreshold` erscheint am nächsten Tag eine ruhige Zeile in «Heute».
- **Blind zählen** (`blindCount`, nur «Erweitert»): Wer zählt, sieht den erwarteten Betrag erst danach.
- **Was der Abschluss schreibt:** die Zeilen im Kassenbuch (Bareinnahme, Abschöpfung, allenfalls Differenz), den Abschluss selbst (`Closing`, Tabelle `closings`: Stückelung, gezählt, erwartet, Zahlarten, Z-Bon, Wechselgeld, Person) und **je MWST-Satz eine `Sale`-Zeile ohne Rezept** (Bezeichnung «Tagesumsatz», eine Portion, Brutto, Satz, `bookedStock: false`, Vorschlag `source: 'closing'`). So rechnen Umsatz, Break-even, Monatsbericht und «Tage ohne Verkauf» ohne Umbau mit.
- **Ohne Aufteilung nach Satz** schreibt der Abschluss eine Zeile zum Normalsatz, mit dem Satz «Ohne Abgrenzung gilt der Normalsatz.» Randen erfindet keine Aufteilung.
- **Ein Abschluss je Geschäftstag** (`Business.businessDayEndsAt`, ADR-0027). Er wird nie gelöscht, nur mit einer Korrektur ergänzt. Ein vergessener Tag bleibt als Lücke sichtbar; ein später erfasster Abschluss trägt «nachgetragen am …».
- **Papier:** Nach dem Abschliessen zeigt die Dokument-Ansicht den Abschluss im Stil «Streifen» (80 mm, ADR-0026), mit dem Wort «Tagesabschluss», ohne Strichcode. Ein Papier zum Geld in den Tresor.

### 5. Jeder Franken zählt einmal

- **Abschluss vor Bons:** Hat ein Geschäftstag einen Abschluss, rechnen Umsatz und MWST nur mit dessen Zeilen. Verkäufe je Gericht (vom Küchenmonitor, ADR-0027, oder von Hand) liefern an diesem Tag nur Portionen und Marge. Ohne Abschluss gilt die Summe der Bons als «vorläufig». Die Regel steht im Kern (Zahlen) und hat einen Test.
- **Beleg-Zeile entweder an Lager oder nicht:** Eine Zeile «an Lager» zählt über ihre Bewegung im Lager-Ledger, eine Zeile «nicht an Lager» über den Beleg. Eine Rechnung, die schon gebuchte Lieferscheine abrechnet, zählt nur ihren Rest.
- **Bargeld:** Ein Beleg «bar aus der Kasse» schreibt die Barausgabe ins Kassenbuch. Ein Beleg «privat bezahlt» schreibt nichts in die Kasse, aber eine Zeile «privat bezahlt» für die Treuhand.
- **Mehrere Geräte:** Kasse und Belege liegen in Stufe 1 auf einem Gerät des Betriebs. Sie gehen nicht über die Kopplung im WLAN (ADR-0028).

### 6. Belege mit Bild

- **Ein Beleg** (`Voucher`, Tabelle `vouchers`) ist eine Quittung, Rechnung oder ein Lieferschein eines Lieferanten als Ausgabe: Datum, Lieferant, Belegnummer, Total, MWST je Satz, Art der Ausgabe (`expenseKinds`), Zahlart, Dateien.
- **Das Original bleibt** (E-08 (a), anders als Rettich-ADR-0028): ein PDF unverändert, ein Foto als eigene Fassung zum Aufbewahren, bei langen Bons mehrere Bilder. Die Dateien liegen als Blob in einer eigenen Tabelle (Vorschlag `voucherFiles`), nicht als Data-URL im Datensatz, mit SHA-256 je Datei. Das löst TD-03 für Belege.
- **Nie überschrieben:** Eine Korrektur der gelesenen Werte ist ein neuer Stand mit Person und Zeit; die Datei bleibt.
- **Kein Rohtext:** Den Text der Texterkennung (ADR-0032) speichert Randen nicht, nur die geprüften Felder. Er lässt sich jederzeit neu lesen.
- **Ehrlicher Satz beim Beleg:** «Das Foto ist eine Kopie für dich und deine Treuhand. Bewahre das Papier auf, bis deine Treuhand dir etwas anderes sagt.» Dazu als Information «Aufbewahren bis …» mit der Frist aus `fakten.md`, nie als Versprechen, dass Randen so lange hält.
- **Ohne Bild** (`keepImage` aus): «Dann bewahrst du das Papier auf.»

### 7. Ein Befehl `vouchers.book`

Ein Foto wird mit einer Handlung zu allem, was es bedeutet. `vouchers.book` schreibt in einer Transaktion, mit einem Domain Event:

1. den Beleg als Ausgabe mit seinen Dateien;
2. wenn Zeilen «an Lager» sind und Einkauf an ist: den Wareneingang über denselben Weg wie `shopping.record` und `stock.receive` (Chargen, Bewegungen `receipt`, ADR-0007), mit Verweis auf den Beleg; die Option `toStock` (`ask`, `always`, `never`) steuert die Frage;
3. wenn bar aus der Kasse bezahlt: die Barausgabe im Kassenbuch;
4. die letzten Preise der Artikel, ausser bei Aktionen, damit Kalkulation und Preisbeobachtung stimmen (ADR-0016).

Die heutige Seite «Einkauf erfassen» wird der Prüfschritt dieses Befehls, kein zweites Formular. Ein Beleg ohne Ware (Miete, Strom, Reinigung) ist derselbe Befehl ohne Schritt 2. Die Antwort sagt in einem Satz, was geschah: «Beleg gebucht, CHF 214.35, davon CHF 188.60 an Lager.»

### 8. Monatspaket

- **Ein ZIP je Monat** mit: Übersicht als PDF im Stil «Übersicht» (ADR-0026), `belege-JJJJ-MM.csv`, `kassenbuch-JJJJ-MM.csv`, `tagesabschluesse-JJJJ-MM.csv`, `lohn-JJJJ-MM.csv` (nur mit `payroll_export`, ADR-0023), den Dateien der Belege im Original (`images`) und `LIESMICH.txt`.
- **`LIESMICH.txt`** beschreibt jede Datei und jede Spalte, das Format von Datum (`YYYY-MM-DD`) und Betrag (Franken mit Punkt und zwei Stellen, im Kern weiter Rappen), die Prüfsummen und den Satz «Randen ersetzt keine Buchhaltung. Massgebend sind die Belege und die Abrechnung deiner Treuhand.»
- **CSV** in UTF-8 mit BOM, Trennzeichen Semikolon (`csvSeparator`). Ein Format für ein bestimmtes Buchhaltungsprogramm kommt erst mit einer Treuhand und bleibt eine Datei (ADR-0011).
- **ZIP ohne neue Abhängigkeit:** ohne Kompression («stored»), mit CRC-32, zentralem Verzeichnis und UTF-8-Namen, als kleiner Schreiber in reinem TypeScript im Kern, mit Tests. Bilder und PDF sind schon komprimiert.
- **Teilen** über `shareOrDownload` (ADR-0019). Das ZIP entsteht beim Öffnen der Dokument-Ansicht, damit der Tipp auf «Paket teilen» es nur noch weitergibt. Nimmt das Teilen-Menü kein ZIP an, greift der Download; ob das iPhone ein ZIP teilt, wird vor dem Bau auf einem Gerät geprüft, sonst gehen PDF und CSV einzeln.
- **Hinweis beim Teilen:** «Das Paket enthält Umsatz und Belege. Schick es auf dem Weg, den deine Treuhand vorschlägt.» Das ZIP ist nicht verschlüsselt; eine Verschlüsselung nach ADR-0017 könnte die Treuhand nicht öffnen.
- **Nachträge statt Änderungen:** Bestätigt die Person «Hat deine Treuhand das Paket?», ist der Monat «übergeben am …». Was sich danach in diesem Monat ändert, kommt als Nachtrag in das nächste Paket. Ein übergebenes Paket ändert sich nie still.

### 9. Datei-Import ist keine Anbindung

Für Kassen-Tagesabschluss (AP-10), Waagenbericht (AP-18) und jeden Import von Listen (AP-9) gilt (E-18):

- **Die Person bringt die Datei** über die Dateiauswahl (SE-11). Randen liest sie auf dem Gerät.
- **Jede Zeile ruft dieselben Befehle auf** wie die Eingabe von Hand (ADR-0005, ADR-0011, «Konsequenzen»). Es gibt keinen zweiten Weg in die Daten.
- **Kein Konto, kein Netz, kein Vertrag**, kein Abruf bei einem Kassensystem, einer Waage oder einem Lieferanten.
- **Vorschau vor dem Schreiben** mit Liste der Fehlerzeilen, wie bei der Sicherung (`settings.importPreview`, ADR-0017). Die Zuordnung der Spalten richtet die Person einmal ein; Randen merkt sie sich am Betrieb. Randen merkt sich auch die Prüfsumme jeder Datei und sagt «Diese Datei hast du am … schon eingelesen.»
- **Ein Import setzt Allergene nie auf «keine».** Fehlt die Angabe, gilt «nicht erfasst» (F-06, ADR-0008).

ADR-0011 bekommt damit für Verkäufe «heute auch als Datei, die die Person bringt». Bestätigt Alban E-18, ergänzt CLAUDE.md den Satz zu Anbindungen um «oder als Datei, die die Person selbst bringt».

### 10. Mehrwertsteuer nur als Vorschau

- **Am Betrieb** (`Business.vatMethod`: `none`, `effective`, `flat_rate`, `imbiss_flat`, `unknown`; dazu `flatRates` mit Gültigkeit). Gefragt beim ersten Monatspaket («Bist du MWST-pflichtig?», «Wer macht deine Buchhaltung?»), nie im Einrichten.
- **Die Methode ändert nur die Vorschau**, nie die gebuchten Zeilen. Sätze, Saldosteuersätze und die Pauschalregelung für Imbisse stehen als Daten mit Quelle und «gültig ab» in `fakten.md` («Buchführung, Kasse und Mehrwertsteuer» und «Take-away, Lieferung und Stände»).
- **Satz in der Vorschau:** «Vorschau aus deinen Belegen und Tagesabschlüssen. Die Abrechnung macht deine Treuhand.»
- Ob der Wareneinsatz netto oder brutto rechnet (offen seit ADR-0015), entscheidet E-09; Empfehlung: Die Methode am Betrieb entscheidet.

### 11. «Wie steht es heute» und Liste «Heute»

- **Höchstens fünf Zahlen** im Cockpit, der Umsatz in der dunklen Karte. Eine Zahl aus dem Einkauf heisst «Einkauf in Prozent vom Umsatz, Richtwert», nie «Wareneinsatz»; genau wird der Wareneinsatz mit der Inventur.
- **Neue Zeilen** in `CockpitTodoKindSchema` (`packages/core/src/modules/cockpit/contract.ts:45-55`): `closing_open`, `vouchers_unchecked`, `cash_difference`, `driver_cash_open`, `month_package_ready`.

### 12. Personen und Rollen

- Rollen nach ADR-0022: Inhaber:in sieht alles; Küchenchef:in, Service, Verkauf, Fahrer:in, Aushilfe und Einkauf arbeiten mit, ohne Kassenstand und Einstellungen; für Köch:innen, Lernende und «Andere» ist das Modul ausgeblendet. Der Betrieb kann jede Zelle ändern, nur nicht die Zeile der Inhaberin oder des Inhabers.
- **Wer gezählt hat**, steht am Abschluss, damit man nachfragen kann. Es gibt keine Auswertung von Differenzen oder Fahrerkassen je Person und keine Rangliste ([`../regeln.md`](../regeln.md), E.4).

## Folgen

- Ein Imbiss sieht drei neue Einstiege: «Beleg fotografieren», «Tagesabschluss», «Monatspaket». Wer weder Speisekarte noch Bestellen nutzt, bekommt «Kasse» als vierten Tab (Masterplan, Abschnitt 2.15).
- Der Tagesabschluss wird der bequemste Weg zum Umsatz eines echten Betriebs. Die Befehle `sales.record` und `sales.list` und die Seiten dazu baut schon AP-0 (TD-44, F-30); der Abschluss schreibt dieselben Zeilen.
- Neue Tabellen `cashEntries`, `closings`, `vouchers`, `voucherFiles` und `monthPackages` mit Dexie-Version und Test. Eine alte Sicherung ohne diese Tabellen gilt als leer (AP-0). Bilder reisen in der Sicherung nur aus Monaten, die noch in keinem Monatspaket waren (E-10); das Format v1 bleibt.
- Speicher: Bilder über Jahre füllen Gerät und Sicherung. Geschätzt sind es 30 bis 50 MB im Monat bei drei Belegen am Tag; AP-16 misst das. Randen bittet schon um dauerhaften Speicher (SE-03).
- Nebenwirkungen: SE-06 und SE-11 nennen neu «Beleg einer Ausgabe» und «PDF aus Dateien»; SE-08 und SE-10 nennen das Monatspaket; SE-02 nennt die neuen Tabellen.
- Eine kurze Arbeitsanweisung «So führt Randen Kasse und Belege» liegt dem Paket bei, damit die Treuhand die Abläufe kennt.
- Glossar: Beleg, Kassenbuch, Tagesabschluss, Kassendifferenz, Abschöpfung, Fahrerkasse, Monatspaket, Nachtrag.

## Alternativen

- **Bild nicht behalten wie Rettich** (E-08 (b)): verworfen. Das Bild ist der Sinn des Monatspakets, und Buchungsbelege sind aufzubewahren. Rettich bleibt, wie es ist; von Randen fliesst nichts zurück (CLAUDE.md, Arbeitsweise 7).
- **Kassenbestand als Feld, das man nachführt:** verworfen. Ein gespeicherter Bestand lässt sich überschreiben; das Ledger zeigt jede Bewegung.
- **Differenz still angleichen:** verworfen. Eine Kasse, die immer stimmt, sagt nichts.
- **Kasse und Belege hart an «Zahlen» binden**, wie der Auftrag es nahelegt: verworfen. Ein Imbiss zu zweit bleibt schlanker; die Kacheln im Cockpit genügen ihm.
- **ZIP mit einer Bibliothek:** möglich und erlaubt, aber für «stored» nicht nötig.
- **Jeder Import einzeln mit Alban** (E-18 (b)): verworfen als Regel. Ein Import ist ein weiterer Aufrufer derselben Befehle, wie ADR-0011 es vorsieht.

## Annahmen

- Die Kennungen der Arten in Punkt 3, die Tabellennamen und `source: 'closing'` sind Vorschläge; AP-16 legt sie fest.
- Die Schwelle der Kassendifferenz (CHF 20, `differenceThreshold` 2000) ist eine Annahme ohne Quelle und heisst «Richtwert».
- Die Grösse der Fassung zum Aufbewahren (längste Seite etwa 2400 px) und die Menge im Monat sind Schätzungen zum Messen.
- Semikolon als Trennzeichen passt für die üblichen Tabellenprogramme in der Schweiz; mit einer Treuhand zu prüfen.

## Offen

- Ob Treuhand oder Steuerverwaltung ein Foto aus Randen als Ersatz des Papiers anerkennen, ist nicht geprüft. Bis dahin gilt der Satz in Punkt 6.
- Welche Spalten eine Treuhand wirklich einliest und in welchem Rhythmus sie Unterlagen will, zeigt erst der Pilot.
- Ob Safari auf dem iPhone Blobs in IndexedDB über Jahre zuverlässig hält und ob das Teilen-Menü ein ZIP annimmt, prüft AP-16 auf einem Gerät.
- E-08 (Bild behalten), E-09 (netto oder brutto), E-10 (Sicherung) und E-18 (Datei-Import) entscheidet Alban.
