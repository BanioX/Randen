# ADR-0033: Vermittler für die Kopplung

- **Status:** Entwurf, zur Bestätigung durch Alban (24.11.2026)
- **Datum:** 2026-11-24
- **Entscheid von:** Alban für den Vermittler selbst (24.11.2026, W15: «einmal Koppeln reicht bis entkoppelt wird weil chef einen rauswirft»; auf die Frage nach einem Vermittler: «Vermittler bauen (Recommended)»). Die Grenzen schreibt Claude nach Albans Wünschen W13, W14 (mit der Korrektur zum Entfernen) und W15. Die Wünsche stehen wörtlich in [`../intern/auftraege/wuensche-2026-11.md`](../intern/auftraege/wuensche-2026-11.md), die Kürzel W, E, AP und K im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ergänzt:** [ADR-0028](0028-kopplung-von-geraeten-im-wlan-des-betriebs.md) (Neu verbinden ohne erneutes Scannen; Koppeln, Datenkanal und seine Grenzen bleiben)
- **Betrifft:** [ADR-0006](0006-data-stays-on-the-device.md) (zweite, eng begrenzte Ausnahme: nur der verschlüsselte Handschlag der Kopplung geht über einen eigenen Vermittler im Internet; Betriebsdaten bleiben im WLAN des Betriebs), Masterplan Abschnitt 0.1 («Server: NEIN», Ausnahme nur für diesen Zweck), [ADR-0003](0003-three-layers-local-first.md) (Kern über Ports), [ADR-0013](0013-iphone-ipad-web.md) (Abnahme auf echten Geräten), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Sicherung ohne Schlüssel), [ADR-0020](0020-suite-der-firma.md) (eine Herkunft pro Produkt), [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Register, Gerätemodus «Pass»), [ADR-0025](0025-konten-sync-und-push.md) (nicht der Server der Stufe 2), [ADR-0027](0027-kuechenmonitor-und-bons-auf-einem-geraet.md) (Wake Lock), [ADR-0030](0030-daten-der-mitarbeitenden.md) (Datenblatt für Mitarbeitende), [ADR-0032](0032-erkennung-auf-dem-geraet.md) (QR-Code lesen), [ADR-0034](0034-rollenprofile-stufen-und-arbeitsplatz.md) (Einladung, Rollenprofil, Rechte), [ADR-0035](0035-plattform-und-branchen-der-suite.md) (Plattform der Suite)
- **Ändert beim Bau:** CLAUDE.md, harte Regel «Nichts verlässt das Gerät»: Zusatz «ausser dem verschlüsselten Handschlag der Kopplung über den Vermittler (ADR-0033)»; `wrangler.jsonc` (Skript, Durable Object, `run_worker_first`, `preview_urls`); [`../previews.md`](../previews.md); [`../nebenwirkungen.md`](../nebenwirkungen.md) und `apps/web/src/side-effects.test.ts`; die Zeile von ADR-0006 in [`README.md`](README.md)
- **Löst:** W15; den Teil von W14, nach dem niemand täglich scannen soll; die Grenze «jeder Abbruch heisst zwei QR-Codes neu lesen» aus ADR-0028
- **Gebaut in:** noch nicht. Im Arbeitspaket für den Vermittler (Masterplan, Abschnitt 4, Stufe 1), nach AP-19 und zusammen mit dem Zugang der Handys aus ADR-0034. Bis zur Abnahme auf echten Geräten trägt die Kopplung weiter die Beschriftung «Versuch» (ADR-0028, Punkt 9).

## Kontext

Seit W13 koppeln sich Geräte des Betriebs einmal per QR-Code und reden danach verschlüsselt direkt im WLAN des Betriebs (ADR-0028). Mit W14 kommen die Handys der Mitarbeitenden dazu, die gefiltert nach Rolle Daten bekommen (ADR-0034). Alban will nicht, dass jemand dafür täglich scannt: «einmal Koppeln reicht bis entkoppelt wird weil chef einen rauswirft». Er hat dafür am 24.11.2026 einen kleinen Vermittler auf Cloudflare freigegeben, im Gratis-Plan.

Was heute gilt und was die Recherche vom 24.11.2026 ergab:

- **Ohne Treffpunkt bleibt nur die Kamera.** WebRTC braucht Angebot und Antwort, die zwei Geräte auf irgendeinem Weg tauschen; den Weg wählt die App. Eine Web-App findet andere Geräte im WLAN nicht selbst, und Web NFC und Web Bluetooth fehlen in Safari (W14, korrigiert). ADR-0028 tauscht darum zwei QR-Codes mit je rund 600 Zeichen (Messung vom 23.11.2026).
- **Die Grenze von iOS:** WebRTC hält an, sobald der Bildschirm sperrt oder die App in den Hintergrund geht (ADR-0028, Kontext, mit Quellen). Ohne Treffpunkt heisst jeder Abbruch zwei QR-Codes neu lesen (ADR-0028, Punkt 3). Für ein Handy, das jemand mehrmals am Tag öffnet, wäre das täglich.
- **So läuft Randen heute:** als Worker `randen` nur mit statischen Dateien (`wrangler.jsonc`: `assets`, kein `main`), Production aus `main` ([`../previews.md`](../previews.md)). Die CSP steht in `apps/web/public/_headers` mit `connect-src 'self'` und wird in `apps/web/src/security.test.ts:59-60` geprüft. Ein Skript im selben Worker antwortet unter derselben Herkunft.
- **Cloudflare, Gratis-Plan** (gelesen am 24.11.2026, Stand der Seiten in Klammern):
  - Workers: 100'000 Anfragen am Tag, neu um 00:00 UTC, 10 ms CPU je Anfrage, darüber Fehler 1027 ([Workers, Limits](https://developers.cloudflare.com/workers/platform/limits/), 19.11.2026).
  - Statische Dateien: «Requests to static assets are free and unlimited»; nur Anfragen, die auf ein Muster in `run_worker_first` passen, starten das Skript ([Static Assets, Billing and limitations](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), 12.11.2026).
  - Durable Objects: im Gratis-Plan nur mit SQLite-Speicher; 100'000 Anfragen und 13'000 GB-s Laufzeit am Tag; eingehende WebSocket-Nachrichten zählen im Verhältnis 20 zu 1; über einer Grenze schlagen weitere Vorgänge fehl ([Durable Objects, Pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), 13.11.2026). Speicher 5 GB für das Konto und 1 GB je Objekt ([Durable Objects, Limits](https://developers.cloudflare.com/durable-objects/platform/limits/), 13.11.2026).
  - Mit der Hibernation-API kostet eine ruhige WebSocket-Verbindung keine Laufzeit; der Arbeitsspeicher des Objekts beginnt danach leer ([Durable Objects, WebSockets](https://developers.cloudflare.com/durable-objects/best-practices/websockets/), 18.11.2026).
  - Durable Objects lassen sich auf die EU beschränken (`jurisdiction("eu")`, [Durable Objects, Data location](https://developers.cloudflare.com/durable-objects/reference/data-location/)); ob das im Gratis-Plan geht, sagt die Seite nicht.
  - Workers KV: 1'000 Schreibvorgänge am Tag ([KV, Limits](https://developers.cloudflare.com/kv/platform/limits/), 30.10.2026); eine Änderung wird an anderen Orten «up to 60 seconds or more» später sichtbar ([KV, How KV works](https://developers.cloudflare.com/kv/concepts/how-kv-works/), 21.4.2026).
  - Version-URLs entstehen für einen Worker mit Durable Object nicht ([Version URLs](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/), 19.11.2026).
- **CSP und WebSocket:** Nach CSP Level 3 deckt `'self'` auch `wss:` derselben Adresse. MDN warnt: «`connect-src 'self'` does not resolve to websocket schemes in all browsers» ([MDN, connect-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src), 3.7.2026). WebKit hat den Abgleich mit [Fehler 235873](https://bugs.webkit.org/show_bug.cgi?id=235873) am 2.4.2022 angepasst und [Fehler 201591](https://bugs.webkit.org/show_bug.cgi?id=201591) als Duplikat davon geschlossen; ab welcher Safari-Version, steht dort nicht.

Widersprüche aus dem Abgleich:

- ADR-0028, Punkt 1, schliesst einen Signal-Server aus, und seine Alternativen nennen ein Relais in der Cloud «heute NEIN»; Abschnitt 0.1 des Masterplans sagt «Server: NEIN». Lösung: Albans JA vom 24.11.2026 (W15) gilt nur für den Handschlag; die Datenwege aus ADR-0028 bleiben, wie sie sind.
- ADR-0025 empfiehlt Weg (c), ein Relais im Gratis-Plan ohne Zusage zum Ort, nicht. Diese Empfehlung gilt für Betriebsdaten mit Lohn, Stunden und Gästedaten; über den Vermittler geht davon nichts.

## Entscheid

### 1. Eine zweite, eng begrenzte Ausnahme von ADR-0006

Der Vermittler ist ein kleiner Dienst unter der Adresse von Randen, der zwei gekoppelten Geräten hilft, einander wiederzufinden. Nur so und nur das:

- **Nur der Handschlag.** Er reicht für eine Kopplung die Nachrichten weiter, mit denen zwei Geräte eine WebRTC-Verbindung aushandeln: Gruss, Angebot und Antwort mit den lokalen Kandidaten (ADR-0028, Punkt 2), Abschied. Sonst nichts.
- **Nur verschlüsselt.** Jede Nachricht ist Ende-zu-Ende verschlüsselt mit dem Schlüssel der Kopplung (Punkt 3). Der Vermittler kann sie weder lesen noch unbemerkt ändern.
- **Nichts bleibt.** Eine Nachricht wird nach der Zustellung gelöscht, spätestens nach 60 Sekunden. Keine Konten, keine Anmeldung, keine Protokolle mit Inhalt.
- **Betriebsdaten nie.** Bons, Pläne, Stunden, Karte und alles andere gehen nur über den Datenkanal direkt im WLAN des Betriebs (ADR-0028, Punkt 1: `iceServers: []`, nur Kandidaten vom Typ `host`, kein STUN, kein TURN). Findet sich im WLAN kein Weg, entsteht keine Verbindung; einen Umweg über das Internet gibt es nicht.
- **Kosten:** Gratis-Plan (Punkt 11). Vor einem bezahlten Plan fragt Claude Alban.

Was über den Datenkanal geht, regeln ADR-0028 (Bons) und ADR-0034 (gefilterte Daten einer Rolle für Handys); dieses ADR ändert daran nichts. Für alle anderen Wege gilt ADR-0006 unverändert, und ein Server für Daten bleibt Albans Entscheid E-24 (ADR-0025).

### 2. Wo er läuft

- **Im selben Worker wie die App.** Der Vermittler kommt als kleines Skript in den Worker `randen`. Nur Anfragen an `/relay/*` starten es (`run_worker_first: ["/relay/*"]`); alles andere bleibt statische Datei, frei und ohne Grenze.
- **Ein Durable Object je Kopplung,** benannt nach der Kennung der Kopplung (Punkt 3), mit SQLite-Speicher, dem einzigen im Gratis-Plan. Die Geräte verbinden sich per WebSocket über die Hibernation-API; eine ruhige Verbindung kostet keine Laufzeit.
- **Dieselbe Herkunft wie die App** (ADR-0020, Punkt 3), darum bleibt `connect-src 'self'` (Punkt 12).
- **Ort:** Vorschlag `jurisdiction("eu")` für die Durable Objects, damit sie nur in der EU laufen und speichern (Annahme: im Gratis-Plan möglich). Das Skript selbst läuft im Rechenzentrum nahe beim Gerät.
- **Keine Protokolle:** Das Skript schreibt nichts in Logs, `observability` bleibt aus. Cloudflare zählt als Betreiber der Plattform Anfragen und sieht wie bei jeder Website IP-Adressen und Adressen der Anfragen.

### 3. Erstes Koppeln und Schlüssel der Kopplung

- **Einmal per QR-Code, wie in W13 und ADR-0028, Punkt 2:** Angebot und Antwort gehen über die Kamera, die Geräte liegen nebeneinander, Internet braucht es nicht. Für ein Handy der Mitarbeitenden ist der erste QR-Code die Einladung aus ADR-0034.
- **Dazu je ein öffentlicher Schlüssel.** Jedes Gerät erzeugt für die Kopplung ein Schlüsselpaar (ECDH P-256, WebCrypto) und legt den öffentlichen Teil in seinen QR-Code, rund 90 Zeichen mehr. Angebot und Antwort passen weiter in je einen Code (Schluss aus der Messung in ADR-0028, nicht gemessen).
- **Daraus leiten beide Geräte** mit HKDF-SHA-256 zwei Werte ab: den **Schlüssel der Kopplung** (AES-GCM, 256 Bit) für die Nachrichten am Vermittler und die **Kennung der Kopplung** (128 Bit), unter der sich die zwei Geräte beim Vermittler treffen. Ein Foto eines oder beider QR-Codes verrät den Schlüssel nicht, weil der private Teil das Gerät nie verlässt.
- **Gespeichert** als nicht exportierbarer `CryptoKey` in der Tabelle `pairings` des Geräts (ADR-0028, Punkt 2), nicht in der Sicherung. Der Vermittler sieht nie einen QR-Code, keinen Schlüssel und keinen Fingerabdruck. Den Schlüssel des Betriebs (ADR-0034) kennt er ebenfalls nicht.
- **Zwei Schlösser:** Nach dem Entschlüsseln prüft jedes Gerät, ob der DTLS-Fingerabdruck im Angebot zur gespeicherten Kopplung passt (ADR-0028, Punkt 2). Behält Safari das Zertifikat nicht (ADR-0028, Offen), genügt der Schlüssel der Kopplung: Nur das gekoppelte Gerät kann ein gültig verschlüsseltes Angebot schicken. Ein falscher Vermittler kann Nachrichten verwerfen, aber nie ein fremdes Gerät unterschieben.

### 4. Nachrichten am Vermittler

- **Vier Arten** (Vorschlag, das Paket legt sie fest): `hello` mit Version des Protokolls, `offer` und `answer` mit der ganzen Beschreibung und allen lokalen Kandidaten auf einmal, `bye`.
- **Jede Nachricht** ist mit AES-GCM und einem zufälligen IV von 96 Bit verschlüsselt; die Zusatzdaten binden Kennung, Seite und Zeitpunkt. Ein Gerät verwirft, was älter als 60 Sekunden ist, was es schon gesehen hat und was sich nicht entschlüsseln lässt.
- **Offen lesbar** sind nur die Kennung und die Seite («a» für das Gerät, das den ersten QR-Code gezeigt hat, «b» für das andere). So gibt der Vermittler jeder Seite höchstens eine Verbindung. Eine Nachricht ist höchstens 4 KB gross.
- **Zustellen:** Ist die andere Seite verbunden, reicht der Vermittler die Nachricht sofort weiter. Sonst wartet sie höchstens 60 Sekunden, Vorschlag im Arbeitsspeicher des Durable Object; schläft es vorher ein, ist sie früher weg, und das Gerät fragt neu.

### 5. Was der Vermittler sieht und behält

| Was | sieht er | behält er |
| --- | --- | --- |
| Kennung der Kopplung | ja, in der Adresse `/relay/<Kennung>` | nur als Sperre (Punkt 8) |
| Zeitpunkt und Grösse der Nachrichten | ja | nein |
| IP-Adressen und Browser der Geräte beim Verbindungsaufbau | ja, wie jede Website | nein |
| Inhalt der Nachrichten | nein, nur Chiffretext | bis zur Zustellung, höchstens 60 Sekunden |
| Betrieb, Personen, Rollen, Namen der Geräte | nein | nein |
| Betriebsdaten | nein, sie gehen nie über ihn | nein |

Aus den IP-Adressen lässt sich schliessen, dass zwei Geräte zur selben Zeit im selben Netz sind und dass ein Handy Randen auch anderswo öffnet. Das sagen der Hinweis beim Einladen (W14, Punkt 3) und das Datenblatt für Mitarbeitende (ADR-0030).

### 6. Neu verbinden im Alltag

- **Für jede Kopplung,** zwischen Geräten des Betriebs (Theke und Ofen, ADR-0028) wie zum Handy einer Person (ADR-0034).
- **Das Gerät, das bleibt:** Das Hauptgerät (ADR-0028, Punkt 5; im kleinen Betrieb meist das iPad am Pass) und jedes Gerät im Gerätemodus «Pass» halten für jede getrennte Kopplung eine ruhige Verbindung zum Vermittler offen, solange Randen dort offen ist.
- **Das Gerät, das kommt:** Öffnet jemand Randen oder holt es in den Vordergrund und die Kopplung ist getrennt, verbindet sich das Gerät mit dem Vermittler, schickt `hello` und handelt die Verbindung aus. Steht der Datenkanal, schliesst es die Verbindung zum Vermittler, und das Nachholen aus ADR-0028, Punkt 4, beginnt.
- **Ausserhalb des WLAN des Betriebs:** Findet ICE innert 15 Sekunden keinen Weg, etwa zu Hause oder im Mobilnetz, versucht Randen es nach 1 und nach 5 Minuten wieder, solange die App offen ist, danach erst beim nächsten Öffnen. Im Hintergrund nie.
- **Anzeige im Wort** (ADR-0028, Punkt 6): «Verbunden mit Pass», «Verbinde …» oder «Kein Gerät des Betriebs erreichbar. Bist du im WLAN des Betriebs?». Kein Knopf zum Scannen, solange der Vermittler antwortet.
- **Option des Betriebs** «Automatisch verbinden», Standard an, im Register bei der Kopplung (ADR-0022). Aus heisst: kein Vermittler, Neu verbinden wie in ADR-0028 mit zwei QR-Codes.

### 7. Die Grenze von iOS, ehrlich

- Die Verbindung besteht nur, solange Randen auf beiden Geräten offen und im Vordergrund ist. Sperrt ein iPhone oder wechselt die Person die App, halten WebRTC und WebSocket an (ADR-0028, Kontext). Der Vermittler macht das Neuverbinden automatisch; er hält keine Verbindung im Hintergrund und weckt kein Gerät. Mitteilungen gibt es erst in Stufe 2 (AP-21).
- Darum bleibt das iPad am Pass im Gerätemodus «Pass» offen, mit Wake Lock und «Geführter Zugriff» (ADR-0022, ADR-0027). Ein Handy holt Neues, wenn die Person Randen im WLAN des Betriebs öffnet; was es beim letzten Mal bekommen hat, bleibt ohne Netz lesbar bis zum Ablauf des Profils (Punkt 9).
- Text in der App: «Dein Handy holt Neues, wenn du Randen im WLAN des Betriebs öffnest. Im Hintergrund verbindet es sich nicht.»

### 8. Sperren

«Sperren» darf, wer das Recht «Personen und Rollen verwalten» hat (ADR-0034). Es geschieht auf dem Hauptgerät:

1. Das Hauptgerät löscht den Schlüssel der Kopplung und setzt den Fingerabdruck des Geräts auf seine Sperrliste (W14, Buchstabe c). Es sendet diesem Gerät nichts mehr und nimmt nichts mehr an.
2. Ist das Gerät in diesem Moment über den Datenkanal verbunden, schickt das Hauptgerät vorher «Profil löschen». Randen auf dem Handy löscht dann sofort die Daten des Betriebs.
3. Das Hauptgerät meldet dem Vermittler «gesperrt» für die Kennung, mit einem Enddatum (Ablauf des Profils plus 30 Tage). Der Vermittler stellt für diese Kennung nichts mehr zu, verwirft Wartendes und antwortet nur noch «gesperrt»; nach dem Enddatum löscht er den Eintrag. Setzen kann ihn jedes Gerät, das die Kennung kennt; aufheben kann ihn niemand.
4. Sonst gilt der Ablauf des Profils (Punkt 9). Auf das Wort «gesperrt» des Vermittlers allein löscht das Handy nicht, weil der Vermittler nicht bestimmt, was auf einem Gerät liegt. Es hört auf zu suchen und zeigt: «Der Betrieb hat dieses Handy entfernt. Die Daten des Betriebs löschen sich am 12.12. Du kannst sie jetzt löschen.» mit dem Knopf «Jetzt löschen».
5. **Fernlöschung bleibt Stufe 2** (ADR-0025). Bildschirmfotos und Abschriften verhindert kein System; darum liegen auf Handys nur gefilterte Daten (W14, Punkt 1; ADR-0034).
6. **Ersatz für ein verlorenes Hauptgerät:** Die Kennungen der Kopplungen, ohne Schlüssel, liegen bei den Daten des Betriebs und reisen mit der Sicherung (ADR-0017). Das Ersatzgerät kann nach dem Zurückholen «Alle Kopplungen sperren» und lädt die Handys neu ein.

### 9. Ablauf des Profils

- **Gilt für jedes Profil auf einem Handy,** das kein Gerät des Betriebs ist (Einladung, ADR-0034). Geräte des Betriebs laufen nicht ab; für sie gilt Entkoppeln (ADR-0028, Punkt 6).
- **Frist:** eine Option des Betriebs, Vorschlag 30 Tage, Auswahl 7, 30 oder 90 Tage.
- **Still verlängert:** Bei jeder Verbindung schickt das Hauptgerät über den Datenkanal ein neues «gültig bis» (heute plus Frist). Das Handy verlängert sich nie selbst.
- **Geprüft ohne Netz:** beim Öffnen, bei der Rückkehr in den Vordergrund, stündlich, solange Randen offen ist, und bevor Randen Daten des Betriebs zeigt. Gezählt wird gegen die späteste Zeit, die das Handy je gesehen hat (eigene Uhr, Zeit des Hauptgeräts, letzte Prüfung); eine zurückgestellte Uhr verlängert nichts.
- **Vorher:** drei Tage vor dem Ablauf ein ruhiger Hinweis: «Dein Profil läuft am 12.12. ab. Öffne Randen einmal im WLAN des Betriebs, dann verlängert es sich.»
- **Abgelaufen:** Randen löscht auf dem Handy alle Daten dieses Betriebs, das Profil und die Schlüssel der Kopplung und zeigt: «Das Profil für diesen Betrieb ist abgelaufen. Randen hat seine Daten auf diesem Handy gelöscht. Für eine neue Einladung fragst du im Betrieb.»
- **Ehrlich:** Der Ablauf schützt vor vergessenen Daten, nicht vor einer Person, die absichtlich kopiert oder Randen im Browser verändert.

### 10. Wenn der Vermittler nicht erreichbar ist

- Kein Internet im Betrieb, Grenze des Gratis-Plans erreicht, Störung bei Cloudflare oder Option aus: Randen zeigt «Ohne Vermittler verbindest du mit zwei QR-Codes.» und bietet «Neu verbinden» wie in ADR-0028, Punkt 3. Das geht im WLAN auch ohne Internet.
- Ein Neuverbinden per QR-Code verlängert das Profil wie jede Verbindung und behält den Schlüssel der Kopplung.
- Bis dahin arbeitet jedes Gerät allein weiter und holt beim nächsten Verbinden nach (ADR-0028, Punkt 4).

### 11. Kosten: Gratis-Plan

- **Grenzen** (Quellen im Kontext): 100'000 Anfragen an das Skript und 100'000 an die Durable Objects je Tag, eingehende WebSocket-Nachrichten zählen 20 zu 1; 13'000 GB-s Laufzeit je Tag; 5 GB Speicher. Darüber schlagen weitere Anfragen fehl, bis um 00:00 UTC der Tag neu beginnt. Statische Dateien zählen nicht.
- **Schätzung** (nicht gemessen): Ein Imbiss mit einem iPad und acht Handys, die Randen je zehnmal am Tag öffnen, dazu Versuche ausserhalb des WLAN, braucht rund 250 Anfragen am Tag. Der Gratis-Plan trägt damit einige hundert solcher Betriebe. Im Pilot zählt Claude nach.
- **Über der Grenze** fällt Randen auf die QR-Codes zurück (Punkt 10); Betriebsdaten sind davon nie betroffen.
- **Vor einem bezahlten Plan** oder einem anderen Dienst, der Geld kostet, fragt Claude Alban (CLAUDE.md, Arbeitsweise 4). Beträge stehen nicht hier.

### 12. Code, Nebenwirkungen und CSP

- **Skript** in eigenem Ordner (Vorschlag `apps/relay/`), TypeScript ohne Abhängigkeit zur Laufzeit. Es nimmt nur WebSocket-Anfragen an `/relay/<Kennung>` an, sendet selbst nie eine Anfrage nach aussen, schreibt nichts ausser der Sperre und setzt eigene Kopfzeilen (`X-Robots-Tag: noindex`, `Cache-Control: no-store`), weil `_headers` nur für statische Dateien gilt.
- **Protokoll im Kern:** Schemas der Nachrichten, Ableitung, Prüfung von Alter und Wiederholung, reines TypeScript. Vermittler und Verschlüsselung erreicht der Kern über Ports (Vorschlag `RendezvousLink` neben `PeerLink` aus ADR-0028, ADR-0003); den Adapter mit WebCrypto und WebSocket hat `apps/web`. Die Tests des Kerns laufen mit Attrappen ohne Netz.
- **CSP:** dieselbe Herkunft, `connect-src 'self'` bleibt, `security.test.ts` bleibt unverändert. Ein E2E-Test mit WebKit prüft, dass `wss:` unter `'self'` erlaubt ist. Lehnt ein unterstütztes Safari ab, laufen dieselben Nachrichten als HTTPS-Anfragen an dieselbe Adresse, die `'self'` in jedem Browser erlaubt. Eine fremde Adresse in `connect-src` gibt es in keinem Fall.
- **`wrangler.jsonc`:** `main`, `assets.binding`, `run_worker_first`, ein Durable Object mit Migration `new_sqlite_classes`, `observability` aus; der Kommentar «Static assets only» wird nachgeführt. Version-URLs fallen weg; Randen nutzt sie nicht (Preview Builds aus, [`../previews.md`](../previews.md)), darum `preview_urls: false`.
- **Register der Nebenwirkungen:** eine Zeile für `WebSocket` (Vermittler; «ja, nur der verschlüsselte Handschlag der Kopplung, nie Betriebsdaten»; «Alban, 24.11.2026, ADR-0033»), im Test als eigene Art, getrennt von `RTCPeerConnection` (ADR-0028, Punkt 8) und von `WebTransport`, das gesperrt bleibt. `fetch(` kommt nur dazu, falls der Rückfall auf HTTPS gebaut wird. Der Test erlaubt `WebSocket` nur im Code der Kopplung (Vorschlag `apps/web/src/features/pairing/`), nur zu einer Adresse derselben Herkunft, und er durchsucht auch `apps/relay/src`.
- **Suite:** Jedes weitere Produkt bekommt denselben Vermittler aus der Plattform unter seiner eigenen Herkunft (ADR-0020, ADR-0035). Einen gemeinsamen Vermittler über Produkte hinweg gibt es nicht.

### 13. Tests beim Bau

- **Kern:** Beide Seiten leiten denselben Schlüssel und dieselbe Kennung ab (feste Testwerte); Kennung und Schlüssel sind verschieden; eine veränderte, zu alte, wiederholte oder falsch verschlüsselte Nachricht wird verworfen; ein Angebot mit einem anderen Kandidaten als `host` wird abgelehnt (ADR-0028); ein fremder Fingerabdruck wird abgelehnt.
- **Vermittler** (Tests in der Laufzeit der Workers): Zustellung nur innerhalb einer Kennung und nur an die andere Seite; gelöscht nach der Zustellung und nach 60 Sekunden; im Speicher steht nach einem Durchlauf höchstens eine Sperre; gesperrt heisst keine Zustellung und die Antwort «gesperrt»; die Sperre ist nach dem Enddatum weg; Nachrichten über 4 KB und eine dritte Verbindung werden abgelehnt; kein `console.` und kein `fetch(` im Code (statischer Test).
- **App:** Der Ablauf löscht ohne Netz; eine zurückgestellte Uhr verlängert nicht; jede Verbindung verlängert; Geräte des Betriebs laufen nicht ab; «Sperren» löscht den Schlüssel, setzt den Fingerabdruck auf die Sperrliste und meldet die Kennung; «Profil löschen» über den Datenkanal löscht sofort; mit «Automatisch verbinden» aus entsteht kein `WebSocket`.
- **E2E** mit Chromium und WebKit, der Vermittler lokal mit `wrangler dev`: zwei Fenster koppeln mit den Daten der QR-Codes, schliessen, öffnen wieder und verbinden sich ohne QR-Code; ohne Vermittler bietet Randen «Neu verbinden» mit QR-Codes; keine Anfrage verlässt die eigene Herkunft.
- **Messung auf Geräten** (ADR-0013): zwei iPads und ein iPhone im WLAN eines Betriebs: Zeit bis «Verbunden» nach dem Öffnen, Verhalten nach Sperre und App-Wechsel, Hotspot am Stand, Anfragen je Tag im Pilot.

## Folgen

- Mitarbeitende und Inhaber:in koppeln einmal; danach verbinden sich Handy und iPad von selbst, sobald Randen auf beiden offen ist (W15). Die zwei QR-Codes bleiben für das erste Koppeln und als Rückfall.
- **ADR-0006 bekommt eine zweite, eng begrenzte Ausnahme:** Der verschlüsselte Handschlag verlässt den Betrieb und geht über einen eigenen Dienst im Internet; Betriebsdaten bleiben im WLAN des Betriebs. Das «Server: NEIN» aus Abschnitt 0.1 gilt für alles andere weiter. Beim Bau ziehen CLAUDE.md und die Zeile von ADR-0006 im Verzeichnis nach.
- Der Hersteller von Randen betreibt zum ersten Mal einen Dienst, der IP-Adressen und Zeiten von Geräten sieht. Das können Personendaten sein (DSG Art. 5 Bst. a). Vor dem Bau ordnet Claude das mit Quelle in [`../fakten.md`](../fakten.md) ein (Rolle nach DSG Art. 9, Ort nach DSG Art. 19 Abs. 4). Der Hinweis beim Einladen und das Datenblatt nennen den Vermittler, was er sieht, wer ihn betreibt und wo er läuft.
- Für das Neuverbinden braucht der Betrieb Internet; ohne Internet bleibt der Weg mit QR-Codes.
- Der Worker `randen` hat zum ersten Mal Code auf dem Server. Version-URLs fallen weg. `wrangler.jsonc`, `docs/previews.md`, das Register der Nebenwirkungen und sein Test ziehen nach; das Glossar bekommt «Vermittler», «Kennung der Kopplung», «Ablauf des Profils» und «Sperren».
- ADR-0028 verweist bei Neu verbinden, Entkoppeln und seiner ehrlichen Grenze auf dieses ADR. ADR-0025 bleibt unberührt: Der Vermittler ist nicht der Server der Stufe 2 und trägt keine Betriebsdaten.
- Kennung und Schlüssel der Kopplung sind ein Baustein für Stufe 2 (ADR-0025, Weg (b)); ein Relais für Daten bräuchte dort einen eigenen Entscheid.

## Alternativen

- **Weiter nur QR-Codes** (ADR-0028): bleibt der Rückfall. Als einziger Weg verworfen, weil niemand täglich scannt (W15).
- **Ein QR-Code beim Einladen statt zwei:** Die Antwort des Handys ginge über den Vermittler, geschützt mit einem Einmal-Geheimnis aus der Einladung. Bequemer, aber es braucht Internet beim Einladen, und ein Foto der Einladung genügte, um sich an Stelle der Person zu koppeln. Nicht gewählt; das Paket kann es nach der Messung mit einer Bestätigung am Hauptgerät vorschlagen.
- **Workers KV statt Durable Objects:** verworfen. Im Gratis-Plan 1'000 Schreibvorgänge am Tag, und eine Änderung kann an anderen Orten 60 Sekunden oder länger brauchen; für einen Handschlag zu langsam.
- **Öffentlicher Signal-Dienst, STUN oder TURN eines Dritten:** verworfen. Ein fremder Dienst sähe Adressen und Handschlag; ADR-0006 und ADR-0028 schliessen das aus.
- **Daten über den Vermittler, wenn das WLAN nicht reicht:** verworfen. Das wäre ein Relais für Betriebsdaten, also Stufe 2 (ADR-0025, E-24).
- **Löschauftrag beim Vermittler hinterlegen, bis das Handy ihn abholt:** verworfen für Stufe 1. Er bräche die Regel «nach 60 Sekunden weg» und gäbe dem Vermittler die Macht, Geräte zu leeren. Fernlöschung bleibt Stufe 2.
- **Vermittler bei einem anderen Anbieter oder in der Schweiz:** verworfen für jetzt. Das kostet Geld oder bringt einen zweiten Anbieter; Cloudflare trägt Randen schon.
- **Push, um ein Gerät zu wecken:** Stufe 2 (AP-21).

## Annahmen

- Die Grenzen des Gratis-Plans bleiben, wie sie am 24.11.2026 dokumentiert sind. Durable Objects mit `jurisdiction("eu")` gehen im Gratis-Plan (nicht geprüft).
- Rund 250 Anfragen am Tag je kleinen Betrieb ist eine Schätzung.
- Frist 30 Tage mit Auswahl 7, 30 oder 90 Tage, der Hinweis drei Tage vorher, die Wartezeiten 15 Sekunden, 1 und 5 Minuten, die Grösse von 4 KB und das Enddatum der Sperre sind Claudes Vorschläge; das Paket legt sie fest.
- ECDH P-256, HKDF-SHA-256 und AES-GCM laufen über WebCrypto auf iOS, iPadOS und den üblichen Browsern, ohne eigene Abhängigkeit.
- Die Kennungen der Kopplungen, ohne Schlüssel, dürfen in der Sicherung liegen; sonst bleibt ADR-0017 unverändert.
- Im kleinen Betrieb ist das Hauptgerät das iPad am Pass. Ist es nicht offen, bekommen Handys nichts Neues.

## Offen

- Ob Safari `wss:` auf derselben Adresse unter `connect-src 'self'` erlaubt, zeigen der E2E-Test mit WebKit und ein echtes iPhone; sonst gilt der Rückfall auf HTTPS (Punkt 12).
- Wie Randen den Vermittler gegen Missbrauch schützt, der den Gratis-Plan aufbraucht (Grenze je Kennung und Minute, Rate Limiting von Cloudflare): mit dem Paket.
- Ob das Handy auf das Wort «gesperrt» des Vermittlers sofort löschen soll. Das wäre eine Fernlöschung beim nächsten Kontakt mit dem Internet und ändert die Grenzen aus W14 und W15; das entscheidet Alban.
- Ob eine Person ihre eigenen Stunden vor dem Ablauf als Datei behalten kann («Meine Daten», ADR-0030).
- Die Einordnung nach DSG und der Text des Hinweises beim Einladen, mit Quelle in `fakten.md`, vor dem Bau.
