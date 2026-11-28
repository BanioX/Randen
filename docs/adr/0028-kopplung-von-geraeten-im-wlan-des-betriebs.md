# ADR-0028: Kopplung von Geräten im WLAN des Betriebs

- **Status:** Entwurf, zur Bestätigung durch Alban (23.11.2026)
- **Datum:** 2026-11-23
- **Entscheid von:** Alban für die Ausnahme selbst (23.11.2026, W13: «Ein Gerät, WLAN als Versuch»; «Bons verlassen das Gerät, aber nicht den Betrieb»). Die Grenzen in diesem ADR schreibt Claude nach Albans Auftrag (Abschnitt 0: Server, Konten, Sync und Push NEIN; Dienste mit Kosten NEIN) und seinen Wünschen vom 23.11.2026 (W1, W7, W13). Die Kürzel W, E, AP und K stehen im Masterplan [`../intern/ausbau.md`](../intern/ausbau.md).
- **Ergänzt:** [ADR-0006](0006-data-stays-on-the-device.md) (einzige Ausnahme von «Betriebsdaten bleiben auf dem Gerät», nur für Gästebestellungen), [ADR-0027](0027-kuechenmonitor-und-bons-auf-einem-geraet.md) (derselbe Küchenmonitor auf zwei oder mehr Geräten)
- **Ergänzt durch:** [ADR-0033](0033-vermittler-fuer-die-kopplung.md) (24.11.2026, W15): Neu verbinden ohne erneutes Scannen läuft über den Vermittler, der nur den verschlüsselten Handschlag weiterreicht; für Neu verbinden, Entkoppeln, Sperren und die ehrliche Grenze gilt dort das Neuere. Der Vermittler ist nicht der Server der Stufe 2 (ADR-0025) und trägt keine Betriebsdaten; Koppeln per QR-Code und die Datenwege direkt im WLAN des Betriebs bleiben, wie sie hier stehen.
- **Betrifft:** [ADR-0003](0003-three-layers-local-first.md) (Kern ohne Browser, Äusseres über Ports), [ADR-0005](0005-contract-first-modules.md) (Befehle mit `commandId`), [ADR-0013](0013-iphone-ipad-web.md) (Abnahme auf echten Geräten), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Sicherung als Weg zum zweiten Gerät), [ADR-0022](0022-funktionen-2-0-module-optionen-rollen-und-geraetemodus.md) (Option `pairing`, Gerätemodus «Pass»), [ADR-0023](0023-team-arbeitszeit-und-zeit-ledger.md) (Zeitbuchungen gehen nicht über die Kopplung), [ADR-0025](0025-konten-sync-und-push.md) (mehrere Geräte über einen Server), [ADR-0029](0029-kasse-und-belege.md) (Kasse und Belege bleiben auf einem Gerät), [ADR-0032](0032-erkennung-auf-dem-geraet.md) (QR-Code lesen)
- **Ändert in AP-19:** CLAUDE.md, harte Regel «Nichts verlässt das Gerät»: Zusatz «ausser Gästebestellungen über die Kopplung im WLAN des Betriebs (ADR-0028)»; [ADR-0011](0011-no-partner-integrations.md), Zeile «Mehrere Geräte»: «dazu Bons über die Kopplung im WLAN (ADR-0028)»
- **Löst:** K-04 für Stufe 1
- **Gebaut in:** noch nicht. AP-19 «Kopplung im WLAN (Versuch)», nach AP-13 und sobald der Küchenmonitor auf einem Gerät im Pilot läuft.

## Kontext

Albans wichtigste neue Funktion ist der Küchenmonitor (W1, W13): Eine Gästebestellung kommt herein, leuchtet auf, wird zubereitet und geht mit einem Tipp hinaus. ADR-0027 baut ihn auf einem Gerät: Erfassen und Schiene auf demselben iPad, ohne Netz. In vielen Betrieben stehen Theke und Ofen aber an verschiedenen Orten; beim Pizza-Lieferdienst nimmt eine Person am Telefon an, während eine andere backt (W7).

Alban hat am 23.11.2026 entschieden: zuerst ein Gerät, daneben ein Versuch ohne Server, bei dem zwei oder mehr Geräte des Betriebs einmal per QR-Code gekoppelt werden und verschlüsselt direkt im WLAN des Betriebs reden. Bons verlassen dabei das Gerät, aber nicht den Betrieb; es kostet nichts. Mehrere Geräte über einen Server bleiben Stufe 2.

Was heute gilt und was die Recherche vom 23.11.2026 ergab:

- **ADR-0006** erlaubt keinen Server und hält fest, dass mehrere Geräte heute keine Daten teilen; der Weg dorthin ist Albans Entscheid (ADR-0006, «Konsequenzen»). ADR-0011 nennt als Weg zwischen Geräten nur die Sicherung als Datei.
- **Der Test der Nebenwirkungen** zählt `RTCPeerConnection` als Netz (`apps/web/src/side-effects.test.ts:28`). Eine solche Art lässt er nur mit einer Zeile in [`../nebenwirkungen.md`](../nebenwirkungen.md) durch, die «ja» und «Alban, TT.MM.JJJJ, ADR-NNNN» trägt (`side-effects.test.ts:155-173`).
- **Die CSP hilft hier nicht.** `connect-src 'self'` (`apps/web/public/_headers:5`) regelt WebRTC nicht (MDN, «Content-Security-Policy: connect-src»; Liste public-webrtc des W3C, Januar 2018); eine eigene Direktive für WebRTC gibt es erst als vorläufigen Test in den web-platform-tests. Wächter sind darum der Test und dieses ADR.
- **Zwei Fenster im selben Browser** auf demselben Gerät halten sich schon heute gleich: Dexie 4.4.7 verteilt Änderungen zwischen Tabs über `BroadcastChannel`. Das hilft nur im selben Browser auf einem Gerät. Ohne Server bleibt einer Web-App von Gerät zu Gerät nur WebRTC; rohe Verbindungen im lokalen Netz, wie native Apps sie nutzen, kennt der Browser nicht.
- **Messung vom 23.11.2026** (eigene Messung, Chrome unter Linux, ein Rechner): Ein `RTCPeerConnection` mit `iceServers: []` und einem Datenkanal ergibt ein Angebot von 587 und eine Antwort von 585 Zeichen mit genau einem Kandidaten vom Typ `host` und einem mDNS-Namen (`….local`). Der Kanal öffnete sich, die Nachricht kam an. Ein Angebot passt damit ohne Kürzung in einen QR-Code. Safari, zwei Geräte und ein echtes WLAN sind nicht gemessen.
- **Safari** zeigt für lokale Datenkanäle mDNS-Kandidaten statt echter Adressen ([Safari 13 Release Notes](https://developer.apple.com/documentation/safari-release-notes/safari-13-release-notes), 19.9.2019). Ein WLAN mit Gäste-Isolation oder ohne Multicast verhindert vermutlich, dass sich die Geräte finden (Schluss, nicht belegt).
- **Der wunde Punkt:** Auf iOS hält WebRTC an, sobald der Bildschirm sperrt oder die App in den Hintergrund geht ([Apple Developer Forums 774239](https://developer.apple.com/forums/thread/774239), Februar 2025; [WebKit-Fehler 239849](https://bugs.webkit.org/show_bug.cgi?id=239849) für Home-Bildschirm-Apps). Ohne Signal-Server lässt sich eine gerissene Verbindung nicht neu aushandeln; jeder Abbruch heisst zwei QR-Codes neu lesen. Das ist aus der Funktionsweise von WebRTC geschlossen, nicht getestet.
- **QR-Code lesen:** Safari auf iOS hat `BarcodeDetector` nicht. Rettich liest QR-Codes mit `zxing-wasm` und `getUserMedia` (Rettich-ADR-0014); das braucht in Randen `'wasm-unsafe-eval'` (E-17, ADR-0032) oder einen Leser in reinem JavaScript.

Widerspruch aus dem Abgleich:

- **K-04:** W1 verlangt mehrere Bildschirme (Theke, Küche, Abholung). ADR-0006 und der Test sperren jeden Weg von Gerät zu Gerät; `BroadcastChannel` wirkt nur im selben Browser. Bisher lautete die Lösung «erst mit Sync in Stufe 2».

## Entscheid

### 1. Eine begrenzte Ausnahme von ADR-0006

Gästebestellungen und ihre Ereignisse dürfen von einem Gerät des Betriebs zu einem anderen Gerät desselben Betriebs gehen. Nur so und nur das:

- **Nur gekoppelte Geräte desselben Betriebs.** Zwei Geräte werden einmal gekoppelt, indem sie nebeneinander je einen QR-Code zeigen und lesen. Ein Gerät spricht nur mit Geräten, deren Fingerabdruck es aus einer Kopplung kennt, und nur, wenn beide dieselbe `businessId` halten.
- **Nur verschlüsselt und direkt.** WebRTC-Datenkanal, verschlüsselt mit DTLS, direkt zwischen den Geräten im WLAN des Betriebs.
- **Kein Dienst ausserhalb des Betriebs:** kein Signal-Server, kein STUN, kein TURN, keine Adresse im Internet, kein fremder Dienst. `RTCPeerConnection` bekommt immer `iceServers: []`.
- **Nur lokale Kandidaten.** Randen nimmt in Angebot und Antwort nur Kandidaten vom Typ `host` auf und lehnt ein Angebot mit anderen Kandidaten (`srflx`, `relay`) ab.
- **Nur Gästebestellungen** (Tabellen `guestOrders` und `guestOrderEvents` aus ADR-0027). Keine anderen Tabellen: kein Lager, keine Kasse, keine Belege, keine Speisekarte, kein Team, keine Sicherung. **Zeitbuchungen** gehen nicht über die Kopplung, bis Alban nach dem Versuch neu entscheidet (E-14, ADR-0023).
- **Kosten:** keine.

Für alle anderen Daten gilt ADR-0006 unverändert. Mehrere Geräte über Netze hinweg bleiben ADR-0025 (Stufe 2).

### 2. Koppeln mit zwei QR-Codes

1. Auf Gerät A tippt die Person «Gerät koppeln». A erzeugt ein Angebot und zeigt es als QR-Code. Darin stehen die Beschreibung der Verbindung mit dem DTLS-Fingerabdruck von A, die lokalen Kandidaten, die Kennung des Geräts, die `businessId` und die Version des Protokolls.
2. Auf Gerät B tippt die Person «QR-Code lesen». B liest den Code, prüft Betrieb und Version, erzeugt die Antwort mit seinem Fingerabdruck und zeigt sie als QR-Code.
3. A liest die Antwort. Die Verbindung steht, beide Geräte merken sich den Fingerabdruck des anderen und einen Namen («Theke», «Ofen»).

Der Fingerabdruck im QR-Code schützt gegen ein drittes Gerät dazwischen: Die Beschreibung kommt über die Kamera, nicht über ein Netz. Ein Gerät, das nicht neben dem anderen liegt, kann sich nicht koppeln.

**Geräte desselben Betriebs:** Ein zweites Gerät bekommt den Betrieb heute nur über eine Sicherung von Gerät A (ADR-0017), die die Person selbst trägt. Was B von Speisekarte und Gerichten weiss, stammt aus dieser Sicherung; neue Gerichte kommen nur mit einer neuen Sicherung, nicht über die Kopplung.

**Der Schlüssel der Kopplung** ist das eigene Zertifikat für DTLS (`RTCPeerConnection.generateCertificate`) und der Fingerabdruck des anderen Geräts. Beides liegt in einer Tabelle des Geräts (Vorschlag `pairings`, wie `meta` in `apps/web/src/data/db.ts:19-22` und `:69`), nicht in `TABLE_NAMES` und damit nicht in der Sicherung (`packages/core/src/modules/settings/backup.ts:34-40`). Eine Sicherung trägt nie eine Kopplung auf ein drittes Gerät.

### 3. Verbindung, Abbruch und neu koppeln

- **Nach Sperre oder App-Wechsel** reisst die Verbindung auf iOS ab. Ohne Server gibt es keinen Weg, sie still neu aufzubauen. Randen zeigt dann «getrennt» und bietet «Neu verbinden» an: dieselben zwei QR-Codes wie beim Koppeln. Ein Gerät, dessen Fingerabdruck nicht zur gespeicherten Kopplung passt, wird abgelehnt («Dieses Gerät ist nicht gekoppelt.»).
- **Seit ADR-0033** verbinden sich gekoppelte Geräte ohne erneutes Scannen über den Vermittler, sobald Randen auf beiden offen ist; die zwei QR-Codes bleiben für das erste Koppeln und als Rückfall. Über den Vermittler geht nur der verschlüsselte Handschlag, nie ein Bon.
- **Gegenmittel:** Beide Geräte laufen im Gerätemodus «Pass» mit Wake Lock (ADR-0027) und auf dem iPad mit «Geführter Zugriff» (ADR-0022). So bleiben sie im Vordergrund. Ein iPhone in der Hand an der Theke sperrt oft; für den Versuch sind fest montierte iPads der Fall, den Randen empfiehlt.
- **Getrennt arbeitet jedes Gerät allein weiter**, offline wie heute. Was in dieser Zeit entsteht, wartet und wird beim nächsten Verbinden nachgeholt (Punkt 4).

### 4. Übertragen als Befehle mit `commandId`

- **Was über den Kanal geht, sind Befehle**, keine Zeilen: dieselben Befehle des Küchenmonitors, die das Gerät selbst ausführt (etwa Bon erfassen, weiterschalten, zurückholen, stornieren), mit ihrer `commandId` und ihrer Eingabe. Das andere Gerät prüft jede Eingabe mit dem Schema der Schnittstelle und führt sie über `runCommand` aus (`packages/core/src/application/command.ts:97-111`). Ein Befehl, der schon ausgeführt ist, ändert nichts; doppelt senden schadet nie.
- **Eine geschlossene Liste:** Nur Befehle des Küchenmonitors sind auf dem Kanal erlaubt. Alles andere verwirft das empfangende Gerät, ohne es auszuführen. Ein gekoppeltes Gerät ist für Gästebestellungen vertrauenswürdig, für nichts sonst.
- **Nachholen nach Abbruch:** Beim Verbinden nennt jedes Gerät die `commandId`s der Befehle zu Gästebestellungen des laufenden und des vorigen Geschäftstags (`Business.businessDayEndsAt`, ADR-0027). Das andere schickt, was fehlt, in der ursprünglichen Reihenfolge. Ältere Bons braucht die Schiene nicht.
- **Ereignisse werden nur angefügt.** Schalten zwei Geräte denselben Bon weiter, entstehen zwei Ereignisse; der Status wird aus der Folge berechnet (ADR-0027, ADR-0008). Nichts wird überschrieben.
- **Nachrichten** (Vorschlag, AP-19 legt sie fest): `hello` mit Version des Protokolls und der Schnittstelle, Gerät und Betrieb; `have` mit den `commandId`s; `command` mit Name, `commandId` und Eingabe; `ack`. Passen die Versionen nicht, sagt Randen «Bring beide Geräte auf dieselbe Version.» und überträgt nichts.

### 5. Wer erfasst, wer bucht

- **Im Versuch erfasst ein Gerät die Gästebestellungen** (meist «Theke»); die anderen zeigen die Schiene und schalten weiter. So bleibt die Abholnummer je Geschäftstag eindeutig (ADR-0027). Ob ein zweites Gerät erfassen soll, etwa am Telefon, entscheidet die Messung; dann braucht es eigene Nummernkreise.
- **Folgebuchungen schreibt nur ein Gerät:** Verkäufe beim Ausgeben (`Sale`, ADR-0027) und Lager mit der Option `bookStock` bucht nur das Gerät, das beim Koppeln als Hauptgerät gewählt ist. Auf den anderen Geräten führt derselbe Befehl nur das Bon-Ledger nach. So zählt jede Portion einmal (ADR-0029, «Jeder Franken zählt einmal»).
- **Gästedaten** (Adresse und Telefon bei Lieferung, E-05) gehen mit dem Bon und werden auf jedem Gerät am Ende des Geschäftstags gelöscht, nach derselben Regel wie auf einem Gerät.

### 6. Anzeige und Entkoppeln

- **Immer sichtbar im Gerätemodus «Pass»:** «verbunden mit Ofen» oder «getrennt seit 19:42, 2 Bons warten». Der Zustand steht im Wort, nie nur in einer Farbe ([`../regeln.md`](../regeln.md), C.3; ADR-0009).
- **Entkoppeln** unter «Betrieb › Funktionen › Küchenmonitor» löscht auf diesem Gerät den Schlüssel der Kopplung: das eigene Zertifikat (wenn keine andere Kopplung es braucht) und den Fingerabdruck des anderen Geräts. Danach geht nichts mehr zu diesem Gerät, bis neu gekoppelt wird. Gästebestellungen, die schon übertragen sind, bleiben Daten des Betriebs auf beiden Geräten und folgen den Regeln aus ADR-0027.
- **Ein verlorenes Gerät** kann sich nicht von selbst wieder verbinden: Jede Verbindung braucht zwei QR-Codes, die nebeneinander gelesen werden. Entkoppeln auf dem verbleibenden Gerät genügt.

### 7. Kamera nur nach Tipp

- Den QR-Code liest Randen mit der Kamera nur nach einem Tipp auf «QR-Code lesen» (`getUserMedia`, ADR-0032). Die Kamera endet, sobald der Code gelesen oder die Seite verlassen ist.
- **Fallback:** ein Foto des QR-Codes über die Kamera-App oder aus Dateien (SE-06), das Randen auf dem Gerät liest. Eintippen hilft bei rund 600 Zeichen nicht.
- **Leser:** `zxing-wasm` nach E-17 und ADR-0032, oder ein Leser in reinem JavaScript, falls Alban `'wasm-unsafe-eval'` nicht erlaubt. AP-19 wählt nach E-17.

### 8. Wo der Code steht

- `RTCPeerConnection` kommt nur im Code der Kopplung vor (Vorschlag `apps/web/src/features/pairing/`). Ein Test prüft, dass es sonst nirgends steht und dass jede Verbindung mit `iceServers: []` entsteht.
- Das Protokoll ist reines TypeScript im Kern: Schemas der Nachrichten, die Liste der erlaubten Befehle, das Nachholen und der Filter für die Kandidaten. Den Kanal erreicht der Kern über einen Port (Vorschlag `PeerLink`, ADR-0003); die Tests laufen mit einer Attrappe ohne Netz.
- **Register der Nebenwirkungen:** eine Zeile für `RTCPeerConnection` mit «ja, nur Gästebestellungen, nur zu gekoppelten Geräten des Betriebs im WLAN» und «Alban, 23.11.2026, ADR-0028»; eine Zeile für `getUserMedia` (Kamera für den QR-Code, «nein»); die Tabelle `pairings` in der Zeile der Datenbank (SE-02). Damit die Zeile für WebRTC nicht zugleich `WebSocket` freigibt, bekommt `RTCPeerConnection` im Test eine eigene Art mit `network: true` statt der gemeinsamen Regel in `side-effects.test.ts:28`.

### 9. «Versuch» bis zur Abnahme

- Die Option heisst im Katalog «Geräte im WLAN koppeln (Versuch)» (`kitchen_display.pairing`, Standard aus, ADR-0022) und bleibt so beschriftet, bis Alban die Messung auf zwei echten iPads abnimmt.
- **Gemessen wird** im WLAN eines Betriebs: Dauer der Kopplung und des Neuverbindens, Verhalten nach Sperre und App-Wechsel, Verhalten in einem WLAN mit Gäste-Isolation und im persönlichen Hotspot eines iPhones (Stand ohne WLAN, W9), ob Safari das Zertifikat über einen Neustart der App behält, Verlust oder doppelte Bons bei 50 Bons in einer Stunde.
- Bis zur Abnahme kommt kein Code der Kopplung ohne diese Beschriftung in `main`.

## Folgen

- Ein Imbiss oder Pizza-Lieferdienst kann Theke und Ofen auf zwei Geräten betreiben, ohne Server, ohne Konto und ohne Kosten. Bons verlassen das Gerät, aber nicht den Betrieb.
- Der Gerätemodus «Pass» bekommt eine Zeile für den Zustand der Verbindung und den Knopf «Neu verbinden». In «Betrieb › Funktionen» stehen die gekoppelten Geräte mit Namen und «Entkoppeln».
- **Ehrliche Grenze in der App:** «Wenn ein Gerät sperrt oder du die App wechselst, trennt sich die Verbindung. Dann liest du die zwei QR-Codes neu. Bis dahin arbeitet jedes Gerät allein weiter.»
- Neue Abhängigkeiten nur für den QR-Code: ein Leser (ADR-0032) und ein Schreiber für Angebot und Antwort, den AP-19 nach `pnpm licenses:check` wählt. WebRTC selbst bringt der Browser mit.
- Das Protokoll aus Befehlen mit `commandId` und Nachholen ist die halbe Arbeit für Sync in Stufe 2 (ADR-0025). Die Ledger hängen nur an, darum gibt es kaum Konflikte.
- Kasse, Belege, Lager, Team und Zeit bleiben auf einem Gerät des Betriebs (ADR-0023, ADR-0029). Die Sicherung bleibt der einzige Weg, den ganzen Betrieb auf ein anderes Gerät zu bringen.
- Neue Zeilen in `nebenwirkungen.md`, eine geänderte Regel im Test der Nebenwirkungen, ein Eintrag im Glossar («Kopplung», «Hauptgerät»).
- Mit AP-19 ziehen die harte Regel in CLAUDE.md und die Zeile «Mehrere Geräte» in ADR-0011 nach (siehe «Ändert in AP-19» oben); bis dahin gilt beides unverändert.

## Alternativen

- **Nur ein Gerät, auch auf Dauer:** bleibt der Normalfall (ADR-0027) und ist ohne Kopplung vollständig. Verworfen als einzige Antwort, weil Theke und Ofen oft getrennt stehen und Alban den Versuch erlaubt hat.
- **WebRTC mit öffentlichem STUN-Server:** verworfen. Ein fremder Dienst sähe die Adressen des Betriebs, das Angebot wüchse auf mehrere QR-Codes, und ADR-0006 schliesst fremde Dienste aus.
- **Kleine Box im Betrieb als lokales Relais:** verworfen. Sie ist ein Server, kostet Geld für Gerät und Zertifikat und braucht Pflege bei jedem Betrieb ohne IT. Aus einer Seite über HTTPS ist eine unverschlüsselte Verbindung zu einer Adresse im WLAN gemischter Inhalt.
- **Relais in der Cloud mit Ende-zu-Ende-Verschlüsselung:** verbindet von selbst neu und geht über Netze hinweg. Gehört zu Stufe 2 (ADR-0025, E-24); heute NEIN.
- **Zeilen statt Befehle übertragen:** verworfen. Zeilen würden fremde Zustände überschreiben; Befehle laufen durch dieselbe Prüfung wie auf dem eigenen Gerät und sind idempotent.
- **Alle Tabellen übertragen:** verworfen. Das wäre Sync ohne Entscheid, mit Konflikten bei Chargen und Kasse (K-30), und weit mehr als die Ausnahme, die Alban erlaubt hat.

## Annahmen

- ADR-0027 führt Positionen mit `recipeId` oder einer Bezeichnung. Ein zweites Gerät zeigt den Namen eines Gerichts darum aus seinen eigenen Rezepten, die aus der Sicherung stammen. Damit ein neues Gericht von Gerät A auf B nicht fehlt, trägt der übertragene Befehl den Namen zusätzlich als Text (Vorschlag für AP-19); sonst braucht B nach jeder Änderung der Karte eine neue Sicherung.
- Im Versuch erfasst nur ein Gerät, und ein gewähltes Hauptgerät schreibt die Verkäufe. Beides ist Claudes Wahl für den Versuch.
- Der Zeitraum für das Nachholen (laufender und voriger Geschäftstag) und die Namen der Nachrichten sind Vorschläge; AP-19 legt sie fest.
- Die Uhren der Geräte können abweichen. Die Schiene ordnet nach dem Zeitpunkt des Geräts, das den Bon erfasst hat.
- Die Werte der Messung vom 23.11.2026 gelten für Chrome auf einem Rechner; für Safari sind sie Annahmen.

## Offen

- Ob Safari auf zwei iPads die mDNS-Namen im WLAN eines Betriebs auflöst und ob iOS dafür nach der Erlaubnis für das lokale Netz fragt, zeigt nur die Messung auf echten Geräten (ADR-0013).
- Ob der persönliche Hotspot eines iPhones am Stand genügt.
- E-14 (Zeitbuchungen über die Kopplung) entscheidet Alban nach dem Versuch; E-17 (`'wasm-unsafe-eval'`) entscheidet, welcher QR-Leser gebaut wird.
- Ob die Abholanzeige auf einem dritten Gerät (Bildschirm für Gäste) über die Kopplung laufen soll oder als zweites Fenster auf einem Gerät bleibt (ADR-0027).
