# Technische Dokumentation: Versionszeile auf der Startseite

**Feature:** 6-5 · **Requirement:** 3-667 · **Spezifikation:** `docs/specs/3-667-versionszeile-startseite.md` (Cloud ALM 7-18)
**Anwendung:** synachain-hello (15-1) · **Entwicklung:** synachain-hello - Node.js (15-2)
**Pull Request:** https://github.com/Cloudia-ALM/synachain-btp-demo/pull/4
**Version der Anwendung:** 0.3.0

## 1. Überblick

Die Startseite zeigt unten eine Zeile „Version 0.3.0 · Commit a1b2c3d“. Die Werte kommen aus
`getInfo()` in `app/info.js`, also aus derselben Quelle wie `/info` (Feature 6-4).

## 2. Geänderte und neue Dateien

| Datei | Art | Inhalt |
| --- | --- | --- |
| `app/server.js` | geändert | neue Funktion `versionLine(info)`; `homePage(info)` erhält die Angaben aus `getInfo()`; `homePage` exportiert für Tests |
| `app/package.json` | geändert | Version `0.3.0` |
| `app/test/home.test.js` | neu | Tests der Versionszeile |
| `docs/specs/3-667-versionszeile-startseite.md` | neu | funktionale Spezifikation |
| `docs/tests/3-667-testfall-versionszeile.json` (+ `.xlsx`) | neu | Testfall für Cloud ALM |
| `docs/solution/synachain-hello.md` | geändert | Lösungsdoku v3 |

## 3. Umsetzung im Detail

`versionLine(info)` baut den Text:

- Version aus `info.version`, sonst „unbekannt“
- Commit aus `info.commit` als reiner Text (kein Link), sonst „unbekannt“
- bei `info.commitDirty` der Zusatz „(mit lokalen Änderungen)“

Alle Werte werden mit `escapeHtml` maskiert. Die Zeile steht als `<p class="meta">` unter dem
Link „Info zur Version“. `deploy.sh`, `/info`, `/info.json` und `/health` sind unverändert.

## 4. Tests

```bash
cd app
npm test
```

19 Unit-Tests, alle grün. Neu:

| Test | Akzeptanzkriterium / Testfall |
| --- | --- |
| ohne Build-Info: „Commit unbekannt“ | AK3, T3 |
| Startseite liefert `200` mit Versionszeile | AK3, T3 |
| mit Build-Info: Version und Kurz-Hash, kein Link | AK1, T4 |
| Zusatz „(mit lokalen Änderungen)“ | Abschnitt 3 der Spezifikation |
| ohne Version: „Version unbekannt“ | Abschnitt 5 der Spezifikation |

Manuelle Tests T1 und T2 nach dem Deployment: Testfall in Cloud ALM.

## 5. Deployment

Wie bei Feature 6-4: in BAS `git pull`, `git log --oneline -1` prüfen, `cf target` prüfen,
dann `./deploy.sh`. Prüfung über `/info.json` und die Startseite.

## 6. Hinweise und Grenzen

- Die Zeile zeigt keinen Deploy-Zeitpunkt; der steht weiterhin auf `/info`.
