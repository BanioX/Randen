# Bekannte Fehler

Stand 17.11.2026. Fehler, die gefunden, aber noch nicht behoben sind. Bewusste Abkürzungen stehen in [`schulden.md`](schulden.md), Lektionen im [`lernbuch.md`](lernbuch.md). Wer einen Fehler behebt, streicht ihn hier und nennt den Commit.

**Woher:** Ein Code-Review vom 16.11.2026 über die Module, die beim Review der Welle 3 nicht dabei waren (Lager, Stammdaten, Rezepte, Produktion, Einkauf, Cockpit und Demo, Betrieb und Sicherung, Rahmen und Eingabefelder). Jeder Befund wurde von einer zweiten Prüfung gegengelesen, meist mit einem Test oder Skript, das den Fehler zeigt. Ein Befund wurde dabei widerlegt. F-30 kam bei der Prüfung der Doku vom 17.11.2026 dazu.

**Risiko:** hoch = falsche Angaben zu Allergenen oder Selbstkontrolle, Datenverlust oder ein Hauptablauf, der nicht aufgeht · mittel = falsche Zahl oder irreführende Anzeige auf einem Nebenweg · tief = Schönheitsfehler.

## Bestätigt (2)

| Nr. | Bereich | Fehler | Risiko | Ort |
| --- | --- | --- | --- | --- |
| F-09 | Stammdaten | Ein gelöschter Lagerbereich fällt mit seinen Temperaturen aus dem Bericht der Selbstkontrolle | mittel | `packages/core/src/modules/areas/use-cases.ts:588` |
| F-30 | Zahlen | Die Verweise auf das Modul Verkauf führen auf «Nicht gefunden – Diesen Eintrag gibt es nicht mehr»: «Verkäufe erfassen» und «Margen» in den Zahlen (mit «Erweitert» auch «Menu-Engineering»), «Verkäufe» oder «Umsatz» unter «＋ Erfassen» und «Alle» bei den Gerichten im Cockpit. Für `/numbers/sales`, `/numbers/margins` und `/numbers/menu-engineering` gibt es keine Route, seit die Zahlen den Platzhalter `numbers/*` ersetzt haben. Betrifft jeden Betrieb mit der Funktion Zahlen oder Verkäufe und den Demo-Betrieb | mittel | `apps/web/src/features/numbers/routes.tsx:9` |

## Behoben auf dem Weg zu 1.0

Aus dem Auftrag vom 14.12.2026 ([`release-1.0.md`](release-1.0.md)). Jede Korrektur kam mit einem Test, der den Fehler zeigt.

| Nr. | Fehler | Behoben |
| --- | --- | --- |
| F-07 | Ein Markt (Cash & Carry) liess sich nur über die Demo anlegen | `2e39dec`, `bd1e6e2`: «Lieferant oder Markt erfassen» mit der Wahl der Art; `suppliers.create` und `suppliers.update` nehmen `kind`; leere Einkaufsliste und Einkauf im Markt führen zu «Markt erfassen». Ein Wechsel der Art ist gesperrt, solange Artikel oder offene Bestellungen (zum Markt) oder offene Zeilen der Einkaufsliste (zum Lieferanten) daran hängen |
| U-01 | Das Formular «Betrieb» setzte Änderungen zurück, die anderswo gemacht wurden (teilweise bestätigt: Name, Betriebsart, Ziel und MWST; Funktionen und Einrichtung waren nie betroffen, weil `business.update` pro Feld zusammenführt) | `ad8f32b`, `24762e6`: Sichern schickt nur, was die Person im Formular geändert hat |
| U-02 | Nach dem Zurückholen buchte eine entfernte oder ausgeschaltete Person weiter | `ad8f32b`: Beim Start gilt die gemerkte Person nur, wenn sie im Betrieb liegt, nicht entfernt und aktiv ist; sonst die erste aktive Person |
| U-03 | Die handelnde Person liess sich ausschalten, obwohl ihr Entfernen verweigert wurde | `ad8f32b`, `24762e6`: `staff.save` verweigert es; das Blatt sperrt den Schalter und sagt warum |
| U-04 | «Alles löschen» behielt den Tag der letzten Sicherung | `ad8f32b`: Der Wert von `randen:last-backup` wird entfernt, der Schlüssel bleibt |
| F-16 | Der Wochenbedarf zählte Ware als verfügbar, deren Verbrauchsdatum vor dem geplanten Tag liegt | `6ae231e`, `f33c66f`: Die Ware wird nach FEFO in der Reihenfolge der Tage auf die Einträge verteilt (`domain/plan-stock.ts`); eine Charge nach ihrem Verbrauchsdatum zählt an diesem Tag nicht, jede Charge nur einmal |
| F-17 | «Woche füllen» plante ablaufende Ware ein, die schon geplante Einträge brauchen | `6ae231e`, `f33c66f`: Vorschläge nutzen nur, was nach den offenen Einträgen der Woche übrig bleibt |
| F-33 | Eine ältere App holte die Sicherung einer neueren App zurück und verlor still jedes unbekannte Feld | `acf51a4`, `0f199e6`: Jede Sicherung trägt `schemaRevision`; eine neuere wird als Ganzes abgewiesen («Diese Sicherung stammt aus einer neueren Version. Aktualisiere zuerst die App.»), unbekannte Felder und Tabellen werden gemeldet statt abgestreift. Ein Test bindet die Schemas an die Revision; eine Sicherung vom 14.12.2026 muss sich in jeder späteren Version zurückholen lassen (ADR-0017, Nachtrag) |
| U-05 | Eine passwortgeschützte Sicherung einer neueren Version hiess «beschädigt» | `acf51a4`: heisst «zu neu», vor der Frage nach dem Passwort |
| F-06 | Der Import «Mehrere auf einmal» legte Artikel als allergenfrei an; ein Gericht aus Crevetten und Rahm hiess «vegetarisch» und ohne Allergene | `62d9f81`, `abd3e5c`: Importierte Artikel tragen `allergensUnchecked`; erst «Allergene geprüft» im Formular des Artikels hebt die Marke auf, eine Änderung des Preises nicht. Ein Gericht mit einem ungeprüften Artikel, ohne Zutaten oder mit einer leeren Komponente ist «unvollständig», nennt keine Diät, und der Filter für Gäste blendet es aus, sobald ein Allergen ausgeschlossen ist. Die Artikelseite zeigt «Nicht geprüft». Etiketten, Produktionsplan und ihre PDF sagen «Allergene nicht geprüft» statt «keine» und nennen keine Diät; eine Linie, die eine Diät oder «ohne» verspricht, warnt, wenn die App es nicht belegen kann (`77a4340`, `f703a3b`). Revision der Sicherung 2 |
| F-25 | Die Demo hielt einen Betrieb mit eigenen Aufzeichnungen der Selbstkontrolle für leer, und «Demo-Daten entfernen» löschte sie mit | `424ef3a`, `112c7fa`: Die Demo lädt nur in einen Betrieb ohne eigene Daten (jede eigene Zeile zählt, ausser der Einrichtung). «Demo-Daten entfernen» entfernt nur Zeilen der Demo; eine Demo-Zeile, auf die eigene Daten zeigen, bleibt stehen. Name, Betriebsart, Ziel, MWST, Funktionen und Einrichtung kommen so zurück, wie sie vor der Demo waren, ausser die Person hat sie während der Demo geändert (`preDemo`, Revision der Sicherung 3) |
| F-29 | Das Einkaufsbudget des laufenden Monats in der Demo wurde aus einem einzigen Tag hochgerechnet | `424ef3a`: Unter sieben Tagen nimmt die Demo die Werte des Vormonats |
| F-01 | Inventur: Zählungen aus einem anderen Lagerbereich gingen beim Abschliessen ohne Hinweis verloren | `6b593c9`, `059541c`: Die Seite merkt sich jede gezählte Charge mit ihrem Bereich; Übersicht, Bestätigung und Abschluss nehmen alle mit |
| F-02 | Inventur: Gefundene Ware zählte in Zahlen und Cockpit nicht als Inventurdifferenz | `b521ddf`: Der Zugang einer gefundenen Charge trägt die Inventur und zählt als Gewinn der Inventur, nicht als Einkauf |
| F-03 | Eine Inventur mit früherem Datum setzte den heutigen Bestand auf den alten Zählwert und machte spätere Entnahmen rückgängig | `e893a7e`, `059541c`: Erwartet ist der Bestand am Zähltag (heute minus die späteren Bewegungen); die Differenz wirkt auf heute. Wurde danach mehr entnommen als gezählt, steht die Charge auf 0 und die App sagt es |
| F-04 | Wareneingang «als Betrag»: Gebucht wurde ein gerundeter Betrag, nicht der Betrag des Lieferscheins | `d16d18a`, `059541c`: Lieferschein, Zugang im Ledger und Einkäufe in Zahlen, Cockpit und Budget tragen genau den eingegebenen Betrag; die Rundung des Preises pro 1000 Einheiten landet in der letzten Entnahme einer Charge, eine leere Charge geht auf 0 auf |
| F-05 | Verschieben eines Teils einer Charge, die eine Inventur erhöht hatte, scheiterte | `3494364`: Die Restcharge behält eine gültige Ausgangsmenge |
| F-18 | «Woche füllen» setzte im Notfall jedes Gericht in jede Mahlzeit, auch einen Hauptgang zum Frühstück | `92522b9`: Auch im Notfall passt der Gang zur Mahlzeit; sonst bleibt die Mahlzeit leer und die App sagt es |
| F-19 | Code auf dem Etikett und rückverfolgter Code wichen ab, sobald die Charge einer Produktion verschoben wurde | `78a913b`: Beide nennen den Code der Charge, die die Produktion gebucht hat |
| F-26 | Die Zeile «Unter Mindestbestand» rechnete anders als der Bestellvorschlag | `79a5ff9`: Beide nutzen dieselbe Regel (verwendbarer Bestand plus offene Bestellungen, `isBelowMinimum`) |
| F-27 | «Heute» wechselte um Mitternacht nicht, solange die App offen und sichtbar blieb | `0dba2f2` und Folge-Commit: Ein Wecker auf die nächste Mitternacht in Zürich, auch an den Tagen der Zeitumstellung genau |
| F-28 | Das leere Cockpit eines neuen Betriebs blendete die Zeilen der Selbstkontrolle aus | `29cb4dc`: Die fälligen Zeilen stehen über den ersten Schritten |
| F-32 | Nach einem Wechsel zu einer anderen Produktion blieb der Hinweis «Tippe auf …» stehen | `9233a9e`: Hinweis und Druck gehören zur Produktion, die gerade offen ist |
| F-08 | Die Einheit eines Artikels liess sich ändern, während offene Bestellungen und die Einkaufsliste noch die alte trugen | `b0cb680`, `ee5ac1f`: `articles.update` verweigert es, das Formular sperrt die Einheit und sagt warum |
| F-10 | Der Preisverlauf zählte jeden verschobenen Teil einer Charge als eigenen Einkauf | `5c1662c`: Nur eine Charge mit eigenem Zugang ist ein Einkauf (`domain/purchases.ts`) |
| F-20 | Der Bestell-Entwurf rundete eine Menge auf ganze Packungen und zeigte eine andere Bestellung als die gespeicherte | `926681e`, `3752b60`: Was keine ganzen Packungen ergibt, steht als Menge da; der Wechsel zu Packungen geschieht beim Verlassen des Feldes |
| F-21 | Die Preisbeobachtung zählte einen verschobenen Teil einer Aktionscharge als normalen Einkauf | `5c1662c`: dieselbe Regel wie F-10 |
| F-22 | Einkauf im Markt: Jede Temperatur beim Abholen galt als «in Ordnung» | `f7b94fe`, `7e39792`: Jede Zeile wird am Zielbereich gemessen: seine Grenzen, sonst der Richtwert (Kühlung höchstens 5 °C, Tiefkühlung höchstens minus 15 °C nach HyV Art. 25 Abs. 3); Trockenware wird nicht beurteilt. Die Person kann das Urteil übersteuern (Schnittstelle) |
| F-23 | Eine Zeile der Einkaufsliste für einen gelöschten Markt liess sich weder sehen noch abhaken noch entfernen | `d17bb55`: Sie steht ohne Markt in jeder Ansicht |
| F-24 | Die Einkaufsliste zeigte Bestand 0 für eine Zeile ausserhalb des Vorschlags | `ceef113`: Sie zeigt den Bestand der aktiven Chargen |
| F-11 | Ein von Hand gesetztes Allergen verschwand, wenn man einen anderen Allergen-Knopf antippte und eine Zutat dasselbe Allergen mitbrachte | `3b028a9`: Von Hand gesetzte Allergene bleiben, unabhängig von den Zutaten |
| F-12 | Allergene am Artikel einer Eigenproduktion gelangten in die Gerichte; ein entferntes Allergen an einem Einkaufsartikel erreichte die Gerichte nicht | `159fde0`, `323b41e`, `c8a5f9d` und Folge-Commit: Eine Komponente mit Rezept wird nur aus ihrem Rezept berechnet, nie aus der gespeicherten Kopie. Ist ihr Rezept gelöscht oder hat eine Komponente keine Zutaten, ist das Gericht «unvollständig» und nennt keine Diät. Die Artikelseite zeigt dasselbe |
| F-13 | Marge und Wareneinsatz erschienen als sichere Zahl, obwohl ein Preis fehlte | `bda4ed3`, `4dd9769`: Ohne vollständige Kosten keine Marge, kein Anteil und kein Vorschlag; die App nennt, welcher Preis fehlt, auch in der Preiswirkung des Einkaufs |
| F-14 | Der Preisvorschlag verfehlte nach dem Runden das Ziel knapp | `2e7868a`, `1f690c7`: Der Vorschlag steigt um einen Schritt, bis er das Ziel erreicht; gelingt das nicht, gibt es keinen Vorschlag |
| F-15 | Eine Komponente in Stück trug die Überschrift «Kosten pro 1000 Stück», zeigte aber den Preis eines Stücks | `094da14`: Die Überschrift heisst «Kosten pro Stück» |
| F-31 | Die Packungen der Demo trugen ihre Grösse schon im Namen, die App hängte sie noch einmal an: «2 Sack à 10 kg à 10 kg» | `e50385b`, `312a670`: Die Demo nennt nur «Sack», «Karton» …; die App hängt die Grösse nie an einen Namen, der schon mit ihr endet (`packWithSize`, gross oder klein, mit jedem Leerzeichen), in Bestellung, Druck, PDF und auf der Artikelseite |

## Gefunden, Gegenprüfung offen (4)

Die zweite Prüfung dieser Befunde brach am Nutzungslimit ab. Sie gelten erst als Fehler, wenn sie nachgeprüft sind.

| Nr. | Bereich | Befund | Risiko laut Fund | Ort |
| --- | --- | --- | --- | --- |
| U-06 | Eingabe | Eine getippte Einheit ändert nur die Anzeige; wird sie wieder gelöscht, liest der verborgene Schalter kg/l die Zahl 1000-fach falsch | mittel | `apps/web/src/ui/QuantityField.tsx:143` |
| U-07 | Rahmen | Zurückwischen vom linken Rand verlässt die Seite, auch wenn ein Sheet offen ist | mittel | `apps/web/src/app/use-edge-swipe-back.ts:48` |
| U-08 | Eingabe | Ein Datum ohne Jahr landet Anfang Januar im nächsten Dezember; der 29.02. wird in einem Jahr ohne Schalttag verweigert | tief | `packages/core/src/dates.ts:150` |
| U-09 | Eingabe | Das Zahlenfeld liest «1.000» oder «1,000» still als 1, statt nachzufragen | tief | `apps/web/src/ui/NumberField.tsx:20` |

Ein zehnter Fund (Mitternacht im Rahmen) ist derselbe Fehler wie F-27.

## Auf dem Gerät gefunden

| Nr. | Fehler | Stand |
| --- | --- | --- |
| G-01 | «Drucken» tut in der installierten App auf iPhone und iPad nichts. Ursache ist ein Fehler von Apple seit iOS 27 (WebKit-Bug 327504): `window.print()` bleibt dort stumm, im Safari-Tab druckt dieselbe Seite. Betroffen sind alle 13 Druckknöpfe (Alban, 16.11.2026) | behoben (23.11.2026, ADR-0019): Alle elf Druckseiten geben ihr PDF ins Teilen-Menü, von dort «Drucken» oder «In Dateien sichern»; seit 17.11.2026 ist kein Knopf mehr stumm. Noch auf einem echten iPhone zu bestätigen |
| G-02 | Zurückwischen ruckelt: Nach der Zurück-Geste von iOS erschien die alte Seite kurz wieder und glitt ein zweites Mal hinaus (Alban, 17.11.2026, Bildschirmaufnahme) | behoben (23.11.2026, ADR-0021 mit Nachtrag): Am 17.11. verschwand die zweite Bewegung, aber Alban sah am 23.11. die alte Seite nach der Geste noch einmal kurz aufblitzen. Ursache war die View Transition, die React Router beim Schritt zurück nachspielte. Jetzt hat ein Schritt im Verlauf gar keine View Transition mehr. Noch auf dem iPhone zu bestätigen |
| G-03 | «Aufgaben heute» in der Selbstkontrolle: Die Kästchen lagen am linken Rand der Karte und liessen sich auf dem iPhone nicht antippen (Alban, 23.11.2026, Bildschirmfoto). Der Zeile fehlte der Innenabstand, den die anderen Listen mit Kästchen haben; am Bildschirmrand nimmt iOS eine Berührung für die Zurück-Geste | behoben (23.11.2026): Das Kästchen steht 16 px innerhalb der Karte, und ein Tipp auf den Text der Zeile hakt ab (`TodayTasks.tsx`, `ui/Checkbox.tsx`, E2E `check-rows.spec.ts`). Noch auf dem iPhone zu bestätigen |

## Noch nicht geprüft

Die Fehlersuche im Browser, Bereich für Bereich auf iPhone- und Desktop-Grösse, brach am 16.11.2026 am Nutzungslimit ab, bevor sie Ergebnisse lieferte. Sie wird wiederholt.
