# Suite der Firma: die lange Fassung

Für Alban. Die kurze Fassung mit den offenen Fragen ist [ADR-0020](../adr/0020-suite-der-firma.md); wie Randen seine allgemeinen Teile für die Suite baut, steht in [ADR-0035](../adr/0035-plattformfaehig-bauen-fuer-die-suite.md). Stand 24.11.2026 (erste Fassung 16.11.2026).

**Die Firma heisst Onestrand** (Alban, 24.11.2026: «Onestrand.ch ist meine neue Website. Onestrand ist die Dachmarke / Firmenname. Quasi als Business Suite»). Die Suite und ihre Plattform plant eine eigene Sitzung im Repo `BanioX/business-suite` (W18). Diese Datei sagt, was das für Randen und Rettich heisst; was die Suite selbst entscheidet, steht dort (`docs/entscheide.md`, S-01 bis S-22).

Adressen stehen hier als Muster: `<konto>` ist der Name des Cloudflare-Kontos; welche Unteradresse von onestrand.ch eine Ausgabe bekommt, ist offen (Abschnitt 4).

## 1. Was «Suite» heute heisst

- **Onestrand** ist die Firma und die Dachmarke, mit der Website onestrand.ch.
- **Die Suite** sind getrennte, installierbare Apps für Branchen, die Ausgaben. Randen ist die Ausgabe für die Gastronomie; weitere Branchen wie Facility (Reinigung, Putzplan, Objekte) und Hotels (Housekeeping) plant die Suite. Ihr Name kann ändern, ihre technischen Namen nie.
- **Gemeinsam** haben die Ausgaben eine Plattform aus `BanioX/business-suite` (Register der Funktionen, Rechte, Team und Zeit, Kasse und Belege, Dokumente, Erinnerungen, Kopplung, UI-Kit), die Regeln für Gestaltung und Sprache und den Absender.
- **Nicht gemeinsam:** Daten, Speicher und Adresse. Jede Ausgabe lebt unter ihrer eigenen Herkunft; ein Betrieb lebt in genau einer App.
- **Rettich** bleibt für Haushalte, öffentlich und getrennt: keine Ausgabe der Suite, kein Code aus der Plattform, nichts von Randen.
- Das Wort «Suite» steht nie in einer App. Wo die Apps einander nennen, heisst es «Apps von Onestrand».

## 2. Marke

### Drei Ebenen

| Ebene | Wer | Wo sie spricht |
| --- | --- | --- |
| Firma und Dachmarke | Onestrand | onestrand.ch, «Über …» in jeder App, rechtliche Texte, Stores als Herausgeber |
| Ausgaben der Suite | heute Randen (Gastronomie); weitere mit Arbeitstiteln der Suite | Kopf der App, Home-Bildschirm, Dock, Titel im Browser |
| Eigenes Produkt ausserhalb der Suite | Rettich (Haushalte) | wie eine Ausgabe, im eigenen Repo |

### Die Produkte führen

| Wo | Was steht dort |
| --- | --- |
| Kopf der App, Home-Bildschirm, Dock, Titel im Browser | nur das Produkt: «Randen», «Rettich» |
| «Über Randen» | «Randen · von Onestrand» und, später, «Apps von Onestrand» |
| onestrand.ch | der Absender oben, darunter die Produkte |
| Rechtliche Texte (Impressum, Datenschutz, Bedingungen) | Onestrand als Herausgeberin, sobald die Firma eingetragen ist |

Onestrand spricht nur dort, wo jemand nach der Firma fragt. Sie steht nie über einem Produkt, nie in einer Tab-Leiste oder Seitenleiste und nie in einer Meldung. Auch Texte der Plattform nennen Onestrand nicht; sie tragen den Namen der App als Platzhalter (ADR-0035, Punkt 5). Ob Rettich «von Onestrand» zeigt, entscheidet Alban im Rettich-Repo.

### Namensmuster

- **Bisher:** ein Schweizer Gartengemüse, ein Wort, im Text mit grossem Anfangsbuchstaben (Rettich, Randen), technisch klein (`randen`, `@randen/*`; bei Rettich bleibt technisch `fridgeai`, Rettich-ADR-0032).
- **Für die Suite** schlägt ihre Sitzung beschreibende Namen unter der Dachmarke vor (S-05): «Onestrand» mit einem Wort für den Zweck. Ein Gemüse sagt in Reinigung oder Hotellerie nichts; darum empfiehlt ADR-0020 (Frage 2) dieses Muster für neue Ausgaben.
- **Randen** behält seinen Namen, bis Alban vor dem ersten Pilot anders entscheidet (E-27). Ein neuer Name ändert nur Texte und Symbol, nie Datenbank, Präfix, Sicherungsformat, Cloudflare-Projekt oder Adresse.
- Eine Leitfarbe pro Produkt: Rettich Smaragd `#135E42`, Randen Rotwein `#6D1F2F`. Die Leitfarbe heisst in jeder App «was du tippst und was gewählt ist». In der Plattform ist sie ein Thema, kein fester Wert (R-11, Schritt R4).
- Das App-Symbol ist das Zeichen des Produkts auf der Leitfarbe, im Raster 512 × 512 mit Eckenradius 112.

### Was alle Apps teilen

Die geprüften Werte stehen in [`../design.md`](../design.md), Abschnitt «Gemeinsam mit Rettich»: Schrift `#14161A` (in Rettich «Tinte», in Randen `ink`), Systemschrift in `rem`, Ziele 44 px, Radien 12, 16, 24 und Pille, 4-px-Raster, Lucide mit Strich 1.75, Bewegung 150 bis 200 ms, keine Emojis, eine Bedeutung pro Farbe, Dunkelmodus nach Gerät, Breiten 768 und 1024 px, Seitenleiste 256 px. Wo die beiden Apps heute abweichen (Radius 10 px für Segmente bei Rettich, Felder mindestens 16 px nur in Randen, die schmale Leiste von Randen ab 768 px, die Inhaltsbreiten), steht es dort pro App.

Die Sprache folgt [`../regeln.md`](../regeln.md), Abschnitt A, für alle Apps von Onestrand: Deutsch (Schweiz), «du», ruhig, keine Schlagworte, keine Ausrufezeichen.

## 3. Wege zwischen den Produkten

**Heute:** nur über den Home-Bildschirm (iPhone, iPad) oder das Dock und das Startmenü (Mac, Windows). Jede App ist für sich installiert.

**Später:** ein ruhiger Eintrag «Apps von Onestrand» unter «Über …», der auf onestrand.ch führt. Von dort öffnet die Person das andere Produkt und installiert es.

**Nie direkt in die andere App,** aus drei Gründen:

1. Auf iOS öffnet ein Link aus einer installierten Web-App Safari. Safari hat einen anderen Speicher als die installierte App; die andere App sähe dort leer aus, obwohl sie auf dem Home-Bildschirm voll ist.
2. Wer dann in Safari weiterarbeitet, legt Daten am falschen Ort an. Nach der Regel von WebKit löscht Safari den Speicher einer Website, die an sieben Tagen mit Safari nicht besucht wurde; installierte Web-Apps auf dem Home-Bildschirm sind davon ausgenommen.
3. Die Seite der Apps erklärt die Installation; ein direkter Link kann das nicht.

## 4. Adressplan

### Muster

| Stand | Website der Firma | Rettich | Randen | Konten |
| --- | --- | --- | --- | --- |
| Heute | onestrand.ch (Albans Website, noch nicht bei Cloudflare) | `fridgeai.<konto>.workers.dev` | `randen.<konto>.workers.dev` | keine |
| Mit onestrand.ch bei Cloudflare | `onestrand.ch` | bleibt, bis Alban anders entscheidet | eine Unteradresse, Vorschlag `gastro.onestrand.ch` | später `konto.onestrand.ch` |

Vorschauen der Branches laufen unter eigenen Adressen (`<branch>-randen.<konto>.workers.dev`, bei Rettich `<branch>-fridgeai.<konto>.workers.dev`). Jede ist eine eigene Herkunft mit eigenem Speicher; dort liegen nie echte Betriebsdaten.

### Unteradresse nach Zweck oder nach Marke

ADR-0020 (Frage 3) und die Suite (S-04) empfehlen eine Unteradresse **nach Zweck** (`gastro.onestrand.ch`) statt nach Marke (`randen.onestrand.ch`). Eine Adresse lässt sich nach dem ersten Pilot nicht mehr ändern, ohne dass jeder Betrieb mit seiner Sicherung umzieht; eine Marke schon. Alban will den Namen von Randen «sicher anpassen»; die Adresse nach Zweck übersteht das. Weitere Ausgaben bekämen später je ein eigenes Wort nach Zweck, wie es die Suite festlegt.

### onestrand.ch mit Cloudflare verbinden (E-31)

Eine eigene Adresse an einem Worker braucht laut der Suite (S-04) eine aktive Zone bei Cloudflare. Der Schritt gehört Alban, weil er sein Konto beim heutigen Anbieter der Domain braucht:

1. Vorher alle Einträge übernehmen, die heute gelten: E-Mail (MX, SPF und weitere), die Website, allfällige Prüfeinträge; DNSSEC vorher ausschalten.
2. Bei Cloudflare die Zone im Gratis-Plan anlegen und die Nameserver beim Anbieter der Domain umstellen.
3. Prüfen, dass E-Mail und Website weiterlaufen, erst dann die Unteradresse der Ausgabe an den Worker `randen` hängen.

Claude bereitet die Liste der Einträge vor und begleitet den Schritt am Bildschirm. Laut der Suite kostet er nichts; vor dem Umzug wird das noch einmal geprüft.

### Eine Herkunft pro Produkt

Die Herkunft (Origin) ist Schema, Host und Port einer Adresse. An ihr hängen:

- der Speicher (IndexedDB, Local Storage, Cache) und seine Quote;
- der Service Worker und damit das Arbeiten ohne Netz;
- die CSP und die übrigen Kopfzeilen der Antwort;
- die Identität der installierten App: Symbol, Name, Fenster;
- «Websitedaten löschen» im Browser und `Clear-Site-Data`.

Zwei Produkte unter Pfaden einer Adresse (`onestrand.ch/rettich`, `onestrand.ch/randen`) teilten das alles. Löschte jemand die Daten von Rettich, wäre auch die Küche weg. Darum: nie zwei Produkte unter einer Herkunft.

### Warum Unteradressen einer Domain

Unteradressen sind getrennte Herkünfte. Ein Passkey, der später für onestrand.ch angelegt wird, gilt trotzdem auf allen Unteradressen. So bleibt der Weg zu einem Konto von Onestrand offen, ohne dass die Daten der Produkte zusammenfallen. Die Suite plant Konten und ein Relais für alle Ausgaben gemeinsam auf `konto.onestrand.ch`, erst in Stufe 2 und auf Albans Wort (S-14; für Randen E-24).

### Nie umbenennen

Die Cloudflare-Projekte `fridgeai` und `randen` und der Name des Kontos bilden die heutige Adresse. Wer einen davon umbenennt, verschiebt die Herkunft: Die App unter der neuen Adresse ist für den Browser eine andere App, ihr Speicher ist leer, und die Daten bleiben auf jedem Gerät an der alten Adresse liegen. Darum bleiben die Namen, wie sie sind ([`../previews.md`](../previews.md)). Dasselbe gilt für die Datenbank `randen`, das Präfix `randen:` und das Sicherungsformat `randen-backup`, auch wenn die Ausgabe einen anderen Namen bekommt (ADR-0035, Punkt 2).

### Wann die Adresse von Randen feststehen muss

Vor dem ersten Pilotbetrieb (E-19). Bis dahin ist `randen.<konto>.workers.dev` eine Demo. Danach ist die Adresse die App dieser Küche auf ihrem Tablet, mit Lager, Rezepten und den Aufzeichnungen der Selbstkontrolle. Ein späterer Wechsel hiesse: jede Küche zieht mit ihrer Sicherung um. Zieht nur der Code ins Repo der Suite (Schritt R5), ändert sich die Adresse nicht.

## 5. Umzugsregel

Muss eine App doch an eine neue Adresse (etwa Randen vor dem Pilot von `randen.<konto>.workers.dev` auf eine Unteradresse von onestrand.ch), gilt für jedes Gerät:

1. **Zuerst sichern** an der alten Adresse: Randen «Mehr › Daten und Sicherung», Rettich «Mehr › Deine Daten». Die Datei liegt danach bei der Person, nicht auf einem Server.
2. Die neue Adresse öffnen und installieren (Home-Bildschirm, Dock).
3. **Zurückholen** an der neuen Adresse und prüfen, dass alles da ist: bei Randen auch der Bericht der Selbstkontrolle.
4. Erst dann die alte App vom Home-Bildschirm entfernen und ihre Daten löschen.

Das ist die Lektion aus Rettich L-11: iOS fixiert Symbol und Speicher einer Web-App beim Hinzufügen zum Home-Bildschirm; eine neue Adresse oder ein neues Symbol heisst vorher exportieren, danach importieren. Eine Weiterleitung von der alten auf die neue Adresse nimmt keine Daten mit. Ein neuer Name von Randen braucht ein neues Symbol und trifft darum die Personen, die Randen schon installiert haben, genauso: vorher sichern.

## 6. Desktop

- **Heute und ohne Kosten:** dieselbe PWA, aus dem Browser installiert. Ab 1024 px zeigt Randen die Seitenleiste (ADR-0013), Rettich ebenso (Rettich-ADR-0092).
- **So installierst du:**
  - iPhone und iPad: in Safari «Teilen › Zum Home-Bildschirm»;
  - Mac mit Safari: «Ablage › Zum Dock hinzufügen»;
  - Android mit Chrome: Chrome-Menü › «App installieren».
  - Windows und Mac mit Chrome oder Edge: «Installieren» in der Adresszeile.
- **Keine bezahlten Hüllen jetzt.** App Store, Google Play und signierte Programme ausserhalb eines Stores kosten Geld, der Microsoft Store laut Microsoft keine Registrierungsgebühr. Jeder Store verlangt einen Herausgeber; das wäre Onestrand, sobald die Firma eingetragen ist. Jeder Store ist Albans Entscheid ([ADR-0020](../adr/0020-suite-der-firma.md), Frage 5).

| Weg | Kosten | Quelle (recherchiert am 16.11.2026) |
| --- | --- | --- |
| Apple Developer Program (App Store) | 99 USD pro Jahr | [developer.apple.com](https://developer.apple.com/programs/whats-included/) |
| Google Play | 25 USD einmalig | [support.google.com](https://support.google.com/googleplay/android-developer/answer/6112435) |
| Microsoft Store | Registrierung kostenlos (Seite von Microsoft vom 29.10.2026) | [learn.microsoft.com](https://learn.microsoft.com/en-us/windows/apps/publish/partner-center/account-types-locations-and-fees) |
| Code-Signierung für Windows (Trusted Signing), nur ausserhalb eines Stores | nicht belegt: die Preisseite zeigte keinen Betrag; vor einem Entscheid nachsehen | [azure.microsoft.com](https://azure.microsoft.com/en-us/pricing/details/trusted-signing/) |

Am 16.11.2026 geprüft: Apple nennt 99 USD pro Mitgliedsjahr, Google 25 USD einmalig. Die Seite von Microsoft leitet auf «Steps to open a Microsoft Store developer account» (Stand 29.10.2026) weiter und nennt dort keine Registrierungsgebühr für Einzelpersonen und Firmen, wenn das Konto über die Seite für Store-Entwickler eröffnet wird; ein Firmenkonto verlangt eine eingetragene Firma. Die Preisseite für die Signierung lädt ihre Beträge erst im Browser; der Betrag von rund 9.99 USD ist dort nicht maschinell lesbar und bei einem Entscheid nachzusehen.

## 7. Gemeinsamer Code

### Mit der Suite: plattformfähig bauen, ernten, gestempelt zurück

Die Suite hat Randen am 24.11.2026 über Alban gebeten, seine allgemeinen Teile plattformfähig zu bauen (W18). Randen hat das in [ADR-0035](../adr/0035-plattformfaehig-bauen-fuer-die-suite.md) übernommen. Kurz:

- **Randen geht vor.** Kein Schritt der Suite hält AP-0, AP-13 oder den ersten Pilot auf.
- **Bauregeln R-1 bis R-12** (Kopie in [`auftraege/suite-bauregeln-2026-11-24.md`](auftraege/suite-bauregeln-2026-11-24.md)): allgemeine Teile in eigenen Ordnern `platform/`, eine Importgrenze, neutrale Namen und Texte, Rechte nach W16, Querbuchungen über Ports, Regelwerke als Daten, Tests mit schlankem Seed.
- **Betroffen** sind AP-1 (Register), AP-2 (Rollen und Rechte), AP-3 bis AP-6 (Team und Zeit), AP-7 (Checklisten), AP-8 (Erinnerungen), AP-15 (Dokument-Ansicht), AP-16 (Kasse und Belege), der Betriebskalender aus AP-17, AP-19 (Kopplung und Vermittler) und AP-26.
- **Ernte:** Ist ein solches Paket fertig, nennt die Randen-Sitzung den Commit. Die Suite übernimmt den Teil einmal, mit diesem Stempel, und ist danach seine Quelle.
- **Gestempelte Kopie:** Randen bekommt den Teil unter `vendor/onestrand/…` zurück, mit Quelle, Commit und Prüfsumme je Datei, und ändert ihn nie von Hand. Änderungen gehen als Bitte über Alban an die Suite.
- **Herkunft ist heilig:** Datenbank, Präfix, Sicherungsformat, Cloudflare-Projekt und Adresse von Randen werden nie umbenannt.
- **Wer mit wem spricht:** Die Suite schreibt nie in Randen, die Randen-Sitzung nie in die Suite. Alban gibt Bitten weiter.

| Schritt | Wann | Was |
| --- | --- | --- |
| R0 | jetzt | Die Suite liest nur |
| R1 | nach Welle 0 der Suite | Die fünf Kerndateien von Randen kommen aus der Plattform, ohne Datenänderung |
| R2 | an Stelle von AP-1 oder direkt danach | Mechanik des Registers: AP-1 baut sie und die Suite erntet, ausser die Suite liefert sie vorher |
| R3 | je Paket nach seiner Fertigstellung | Ernte mit Stempel |
| R4 | nach dem ersten Pilot der Gastronomie | UI-Kit und Rahmen aus der Plattform; Rotwein, Traube und Kork als Thema |
| R5 | auf Albans Wort, nach einem stabilen Pilot | Der Code von Randen zieht ins Repo der Suite; Adresse und Daten bleiben (E-34) |

### Mit Rettich: kopieren, nie zurück

- Den gemessenen Stand der fünf Kerndateien (`ids.ts`, `format.ts`, `money.ts`, `currency.ts`, `dates.ts`) hält [`../rettich.md`](../rettich.md) fest, Abschnitt «Gemeinsamer Kern (Kopie)». Mit R1 kommen sie in Randen aus der Plattform; Rettich behält seine Kopie.
- Die Suite liefert nie an Rettich.
- **Nie:** Code, Namen oder Strategie von Randen oder der Suite im öffentlichen Rettich-Repo (CLAUDE.md, Arbeitsweise 5 und 7).

## 8. Seite der Apps (Entwurf)

onestrand.ch ist Albans Website. [`suite/startseite.html`](suite/startseite.html) mit [`suite/startseite.css`](suite/startseite.css) ist ein Vorschlag für die Seite, die dort zu den Apps führt:

- statisches HTML und CSS, kein Skript, kein Manifest, kein Speicher, keine Cookies;
- CSP `default-src 'self'` und `script-src 'none'` (im Entwurf als `meta`; ausgeliefert gehört sie in die Kopfzeilen), `noindex`, nicht installierbar;
- Inhalt: der Absender, ein Satz, eine Karte pro Produkt mit Symbol, für wen, «Öffnen» und «So installierst du», dazu «Kein Konto. Jede App hält ihre Daten getrennt auf deinem Gerät.»;
- «Firma» und `<domain>` sind im Entwurf noch Platzhalter. Sie werden Onestrand und die gewählte Unteradresse, wenn Alban Randen zeigen will und die Adresse feststeht (E-19, E-31).

Das Symbol von Rettich liegt als Kopie daneben (`suite/rettich.svg`, aus `apps/web/public/icon.svg` von Rettich); das von Randen wird aus `apps/web/public/icon.svg` dieses Repos gelesen.

Anschauen: im Repo `python3 -m http.server` starten und `/docs/intern/suite/startseite.html` öffnen. Randen liefert die Seite nicht aus, und sie steht nicht in `wrangler.jsonc` (ADR-0020, Frage 4).

## 9. Risiken

| Risiko | Folge | Was dagegen hilft |
| --- | --- | --- |
| Ein Projekt oder das Konto wird umbenannt | Neue Herkunft; die Daten bleiben auf jedem Gerät an der alten Adresse | Namen nie ändern ([`../previews.md`](../previews.md)) |
| Randen startet den Pilot auf einer Adresse, die später wechselt | Jede Küche zieht mit Sicherung um, samt Selbstkontrolle | Adresse vor dem ersten Pilotbetrieb festlegen (E-19) |
| Die Adresse trägt den Namen «Randen», und der Name ändert | Die Adresse passt nicht mehr zur Marke oder zieht um | Unteradresse nach Zweck (Abschnitt 4) |
| Ein Umzug ohne Sicherung | Daten verloren | Umzugsregel (Abschnitt 5); beide Apps erinnern schon heute an die Sicherung (Randen nach 14 Tagen, Rettich nach 30) |
| onestrand.ch zieht zu Cloudflare, und ein Eintrag fehlt | E-Mail oder Website fallen aus | Alle Einträge vorher übernehmen und danach prüfen (Abschnitt 4) |
| Ein Link führt direkt in die andere App | Auf iOS öffnet Safari mit leerem Speicher; die Person glaubt, ihre Daten seien weg | Nur auf die Seite der Apps verlinken |
| Zwei Produkte unter einer Adresse | Gemeinsamer Speicher, ein Löschen trifft beide | Eine Herkunft pro Produkt |
| Die Suite hält Randen auf | Küchenmonitor oder Pilot kommen später | Randen geht vor (ADR-0035, Punkt 2) |
| Ein geernteter Teil wird in Randen von Hand geändert | Zwei Fassungen, die nächste Kopie überschreibt die Änderung | Prüfsummen und Test; Änderungen nur über die Suite (ADR-0035, Punkt 7) |
| Randen ändert einen Teil nach dem genannten Commit | Die Suite erntet einen alten Stand | Ernte per `git diff` ab dem Stempel; jeder neue Commit wird genannt |
| Die Kopien des Kerns mit Rettich laufen auseinander | Geld oder Datum rechnen in den Apps verschieden | Stand in [`../rettich.md`](../rettich.md) messen; Änderung in beiden Repos nachziehen |
| Die Seite der Apps zeigt Randen zu früh | Randen wird gesehen, bevor Alban es will | Entwurf bleibt in `docs/intern/` |
| Die Marke «Onestrand» kollidiert mit einer älteren Marke | Name müsste wechseln, nachdem er öffentlich ist | Prüfung vor dem ersten öffentlichen Auftritt der Suite (E-30, [`firmenname.md`](firmenname.md)) |
| Etwas von Randen oder der Suite landet im Rettich-Repo | Steht öffentlich | Von Randen und der Suite fliesst nichts zurück |

## 10. Entscheide für Alban

Die Fragen mit Optionen und Empfehlung stehen in [ADR-0020](../adr/0020-suite-der-firma.md), Abschnitt «Offene Entscheide», und im [Masterplan](ausbau.md), Abschnitt 8:

1. Name der Firma: **entschieden, Onestrand** (24.11.2026). Offen: Marke prüfen und anmelden (E-30), Eintrag im Handelsregister ([`firmenname.md`](firmenname.md)).
2. Namensmuster für die Ausgaben und Name der Ausgabe für die Gastronomie (E-27; in der Suite S-05).
3. Adressen unter onestrand.ch mit der Frist für Randen vor dem ersten Pilotbetrieb (E-19), onestrand.ch mit Cloudflare verbinden (E-31; in der Suite S-04).
4. Seite der Apps sichtbar.
5. Desktop und Stores (Kosten oben in Abschnitt 6).
6. Konten, Sync und Lizenzen (E-22, E-24).
7. Umzug des Codes von Randen ins Repo der Suite, Schritt R5 (E-34).

Welche Ausgaben die Suite hat (S-01) und wo ihr Code liegt (S-02), bestätigt Alban in der Sitzung der Suite. Preise, Pakete und Vergleiche mit anderen Produkten stehen nicht hier, sondern in Albans privater Ablage (`rettich-intern/ideen/gastro.md`).

## 11. Was die Suite plant (Stand 24.11.2026)

Zur Einordnung, gelesen im Repo der Suite am Commit `0b0aa28`; entscheiden tut Alban dort:

- **Ausgaben nach Arbeitsweise** (S-01, Vorschlag): Gastronomie (Randen), «Vor Ort» (Reinigung, Hauswartung, Maler, Dach, Umzug, Haustechnik, Garten), «Haus» (Hotels, Ferienwohnungen), «Studio» (Coiffeur, Kosmetik, Fitness, Kurse). Jede Ausgabe kann jede Branche einschalten, weil gemischte Betriebe häufig sind und ein Betrieb nur in einer App leben kann.
- **Ein Repo für Plattform, Branchen und Ausgaben** (S-02, Vorschlag): Randen bleibt vorerst in seinem Repo und bekommt die Plattform als gestempelte Kopie.
- **Wer die allgemeinen Teile baut** (S-03, Vorschlag): Randen für alles, was in seinem Masterplan steht; die Suite für Kundschaft, Objekte, Aufträge, Rapporte, Rechnungen, Verträge, Termine und Kurse.
- **Lizenz** (S-13): Randen und Rettich stehen seit 14.12.2026 und 30.11.2026 unter `AGPL-3.0-only` (Randen ADR-0040); für die Suite offen.

Was davon gilt, übernimmt Randen erst nach Albans Antwort, über die Entscheide im Masterplan.
