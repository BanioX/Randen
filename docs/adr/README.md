# Architektur-Entscheide (ADR)

Jeder Entscheid mit Folgen steht hier als eigene Datei `NNNN-titel.md` (ADR-0001). Wer ein ADR anlegt oder dessen Status ändert, führt diese Tabelle im selben PR nach.

| Nr. | Titel | Status | Datum |
| --- | --- | --- | --- |
| [0001](0001-record-architecture-decisions.md) | Architekturentscheide festhalten | angenommen | 2026-11-14 |
| [0002](0002-tech-stack-and-tooling.md) | Tech-Stack und Tooling | angenommen, für den Druck ergänzt durch 0019 | 2026-11-14 |
| [0003](0003-three-layers-local-first.md) | Drei Schichten, local-first, eigene IDs und Soft-Delete | angenommen | 2026-11-14 |
| [0004](0004-money-units-and-prices.md) | Geld als Ganzzahl, Stückpreise pro 1000 Basiseinheiten | angenommen | 2026-11-14 |
| [0005](0005-contract-first-modules.md) | Contract-first, und jedes Modul besitzt seinen Teil | angenommen | 2026-11-14 |
| [0006](0006-data-stays-on-the-device.md) | Betriebsdaten bleiben auf dem Gerät | angenommen, Ausnahme für Bons im Entwurf 0028 | 2026-11-14 |
| [0007](0007-stock-ledger.md) | Chargen, FEFO und das Lager-Ledger | angenommen | 2026-11-14 |
| [0008](0008-computed-not-stored.md) | Allergene, Herkunft, Wareneinsatz und Marge werden berechnet, nie gespeichert | angenommen | 2026-11-14 |
| [0009](0009-wine-red-design.md) | Rotwein, Traube, Kork; und Zinnober für das, was falsch ist | angenommen | 2026-11-14 |
| [0010](0010-du-in-a-business-product.md) | «du» auch im Geschäftsprodukt | angenommen (Albans Bestätigung offen) | 2026-11-14 |
| [0011](0011-no-partner-integrations.md) | Keine Anbindungen an Kasse, Lieferanten und Gäste-Geräte | angenommen | 2026-11-14 |
| [0012](0012-facts-with-sources.md) | Rechtliche Angaben nur mit Quelle, Richtwerte heissen Richtwerte | angenommen | 2026-11-14 |
| [0013](0013-iphone-ipad-web.md) | Eine App für iPhone, iPad und Web | angenommen, ergänzt durch 0019 und 0036 | 2026-11-14 |
| [0014](0014-essentials-and-extras.md) | Grundfunktionen zuerst, alles Weitere zum Einschalten | teilweise ersetzt durch 0015, der Rest durch 0022 (Entwurf) | 2026-11-15 |
| [0015](0015-betriebsarten-und-funktionen.md) | Betriebsarten und Funktionen: jede Küche wählt ihre Komplexität | angenommen, ergänzt durch 0022 und 0031 (Entwurf) | 2026-11-15 |
| [0016](0016-preisaenderung-durchrechnen.md) | Preisänderung durchrechnen: eine Frage, kein Eingriff | angenommen | 2026-11-15 |
| [0017](0017-sicherung-format-und-verschluesselung.md) | Sicherung: Format und Verschlüsselung | Entwurf, zur Bestätigung durch Alban | 2026-11-15 |
| [0018](0018-speisekarte.md) | Speisekarte: aus den Rezepten, Gästeansicht auf dem Gerät, Export als Datei | angenommen, ergänzt durch 0019 | 2026-11-15 |
| [0019](0019-drucken-und-sichern-ueber-pdf-und-teilen.md) | Drucken und Sichern über PDF und Teilen | angenommen, ergänzt durch 0026 (Entwurf) | 2026-11-16 |
| [0020](0020-suite-der-firma.md) | Suite der Firma: getrennte Apps, eine Herkunft pro Produkt, ein ruhiger Absender | Entwurf, zur Bestätigung durch Alban; ergänzt durch 0035 (Entwurf) | 2026-11-16 |
| [0021](0021-zurueck-durch-das-system-ohne-zweite-bewegung.md) | Zurück durch das System ohne zweite Bewegung | angenommen | 2026-11-17 |
| [0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) | Funktionen 2.0: Module, Optionen, Rollen und Gerätemodus | Entwurf, zur Bestätigung durch Alban; Punkt 10 (feste Rollen) ersetzt durch 0034 (Entwurf) | 2026-11-23 |
| [0023](0023-team-arbeitszeit-und-zeit-ledger.md) | Team, Arbeitszeit und Zeit-Ledger | Entwurf, zur Bestätigung durch Alban | 2026-11-23 |
| [0024](0024-erinnerungen-ohne-server.md) | Erinnerungen ohne Server | Entwurf, zur Bestätigung durch Alban | 2026-11-23 |
| [0025](0025-konten-sync-und-push.md) | Konten, Sync und Push (Stufe 2) | Entwurf, zur Bestätigung durch Alban (Entscheidungsvorlage) | 2026-11-23 |
| [0026](0026-dokument-ansicht-vor-dem-drucken.md) | Dokument-Ansicht vor dem Drucken | Entwurf, zur Bestätigung durch Alban | 2026-11-23 |
| [0027](0027-kuechenmonitor-und-bons-auf-einem-geraet.md) | Küchenmonitor und Bons auf einem Gerät | Entwurf, zur Bestätigung durch Alban | 2026-11-23 |
| [0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) | Kopplung von Geräten im WLAN des Betriebs | Entwurf, zur Bestätigung durch Alban; ergänzt durch 0033 und 0034 (Entwurf) | 2026-11-23 |
| [0029](0029-kasse-und-belege.md) | Kasse und Belege: Kassenbuch, Belege mit Bild, Monatspaket | Entwurf, zur Bestätigung durch Alban | 2026-11-23 |
| [0030](0030-daten-der-mitarbeitenden.md) | Daten der Mitarbeitenden: Minimierung, Sichtbarkeit, Aufbewahrung, Verschlüsselung | Entwurf, zur Bestätigung durch Alban; Option `team.wageVisibility` ersetzt durch 0034 (Entwurf) | 2026-11-23 |
| [0031](0031-betriebsarten-saison-und-standplaetze.md) | Betriebsarten, Saison und Standplätze | Entwurf, zur Bestätigung durch Alban | 2026-11-23 |
| [0032](0032-erkennung-auf-dem-geraet.md) | Erkennung auf dem Gerät: WebAssembly, Texterkennung, Codes und Sprache | Entwurf, zur Bestätigung durch Alban | 2026-11-23 |
| [0033](0033-vermittler-fuer-die-kopplung.md) | Vermittler für die Kopplung | Entwurf, zur Bestätigung durch Alban | 2026-11-24 |
| [0034](0034-rollenprofile-stufen-und-arbeitsplatz.md) | Rollenprofile, Stufen und Arbeitsplatz je Rolle | Entwurf, zur Bestätigung durch Alban | 2026-11-24 |
| [0035](0035-plattformfaehig-bauen-fuer-die-suite.md) | Plattformfähig bauen für die Suite Onestrand | Entwurf, zur Bestätigung durch Alban | 2026-11-24 |
| [0036](0036-bedienmuster-fuenf-ziele-und-einstellungen.md) | Bedienmuster: fünf Ziele und Einstellungen oben rechts | angenommen | 2026-11-29 |
| [0037](0037-umfang-von-1-0.md) | Umfang von 1.0: was gebaut ist, dazu ein schlanker Verkauf; Auslieferung ausgeblendet | angenommen | 2026-12-14 |
| [0038](0038-sicherheit-und-budget-fuer-1-0.md) | Sicherheit und Budget für 1.0 | angenommen | 2026-12-14 |
| [0039](0039-onestrand-kitchen.md) | Randen heisst sichtbar «Onestrand Kitchen»; Name, Zeichen und Farben aus einem Modul `brand` | angenommen | 2026-12-14 |
| [0040](0040-lizenz-agpl-3.md) | Lizenz GNU AGPLv3 (`AGPL-3.0-only`) wie Rettich | angenommen | 2026-12-14 |
| [0040](0040-hinweis-auf-neue-version.md) | Hinweis auf eine neue Version statt stillem Austausch | angenommen | 2026-12-14 |
