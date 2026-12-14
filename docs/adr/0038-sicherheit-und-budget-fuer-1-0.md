# ADR-0038: Sicherheit und Budget für 1.0

- **Status:** angenommen
- **Datum:** 2026-12-14
- **Entscheid von:** Claude, im Auftrag von Alban vom 14.12.2026 (Plan [`release-1.0.md`](../release-1.0.md), Schritt 5)
- **Betrifft:** [ADR-0006](0006-data-stays-on-the-device.md) (Betriebsdaten bleiben auf dem Gerät), [ADR-0017](0017-sicherung-format-und-verschluesselung.md) (Sicherung: Format und Verschlüsselung)

## Kontext

Vor 1.0 sollten CSP, Service Worker, Import und die Schlüsselableitung der Sicherung noch einmal gegengelesen werden. Ausserdem fehlte ein Budget für das Paket ([`release-1.0.md`](../release-1.0.md), Abschnitt 2). Das Ergebnis:

- **CSP und Headers:** Die Policy lässt nur `'self'` zu, dazu `data:` und `blob:` für Bilder. `security.test.ts` und der E2E-Rauchtest prüfen sie. Gefehlt hat nur HSTS.
- **Import:** `checkBackup` prüft jede Zeile mit dem Schema ihrer Tabelle und weist alles ab, was es nicht kennt (F-33). Die Grösse der Datei prüfte niemand: Ein Video, das jemand aus Versehen wählt, wurde ganz in den Speicher gelesen und als JSON geparst.
- **Service Worker:** Workbox nimmt jede Datei über 2 MiB still nicht in den Precache auf. Die Seite, die sie braucht, bricht dann offline, und kein Test merkt es.
- **TD-30:** Gemessen in Chromium blockieren 600'000 Runden PBKDF2 über `crypto.subtle.deriveKey` den Tab nicht: Die grösste Lücke eines 10-ms-Takts lag bei 11 ms, die Ableitung dauerte 80 bis 100 ms. WebCrypto rechnet ausserhalb des Haupt-Threads, auch in WebKit. Die Knöpfe zeigen während der Ableitung «busy».

## Entscheid

1. **HSTS** für ein Jahr (`Strict-Transport-Security: max-age=31536000`), ohne `includeSubDomains`, weil andere Hosts der Domain für sich entscheiden. Kein `preload`.
2. **Grösse der Sicherung:** Dateien über 100 MB liest die App nicht (`MAX_BACKUP_BYTES` in `features/settings/files.ts`). Sie sagt das mit einem Satz. Weil Fotos gedeckelt sind (`ui/photo.ts`, unter 450'000 Zeichen), bleibt eine echte Sicherung weit darunter.
3. **Budget für das Paket:** `pnpm bundle:check` läuft nach dem Build, in `pnpm check` und in der CI. Es prüft drei Dinge:
   - Was `index.html` lädt (JavaScript und CSS), bleibt unter 360 KiB gzip (am 14.12.2026: 302 KiB).
   - Der Precache bleibt unter 2.6 MiB (am 14.12.2026: 2.12 MiB).
   - Jede JS- und CSS-Datei des Builds steht im Precache.

   Die Grenzen lassen rund ein Fünftel Luft. Wer sie anhebt, begründet es im Commit.
4. **TD-30 ist widerlegt** und wird geschlossen. Kein Web Worker: Er brächte Code und eine CSP-Frage, aber keinen Nutzen.

## Folgen

- Eine neue grosse Abhängigkeit im ersten Laden oder eine Datei über 2 MiB fällt in der Prüfung auf, nicht erst offline im Keller.
- Die Grenzen gelten für das Web. Die App und der Desktop (Phase 1b) bringen eigene Hüllen mit, aber dasselbe Paket.
