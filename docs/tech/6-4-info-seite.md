# Technische Dokumentation: Info-Seite mit Version, Commit-Stand und Deploy-Zeit

**Feature:** 6-4 · **Requirement:** 3-660 · **Spezifikation:** `docs/specs/3-660-info-seite.md` (Cloud ALM 7-15)
**Anwendung:** synachain-hello (15-1) · **Entwicklung:** synachain-hello - Node.js (15-2)
**Pull Request:** https://github.com/Cloudia-ALM/synachain-btp-demo/pull/3
**Version der Anwendung:** 0.2.0

## 1. Überblick

Die Anwendung zeigt unter `/info` und `/info.json`, welche Version aus welchem Commit wann
deployt wurde. Commit und Deploy-Zeitpunkt werden beim Deployment durch `deploy.sh` in die Datei
`app/build-info.json` geschrieben, weil `cf push` das Git-Verzeichnis nicht hochlädt und
Cloud Foundry keinen Deploy-Zeitpunkt bereitstellt.

```
deploy.sh ──► app/build-info.json ──► cf push ──► info.js liest bei jedem Aufruf
 (git, date)    {commit, dirty, deployedAt}         package.json + build-info.json
                                                    ──► /info (HTML), /info.json
```

## 2. Geänderte und neue Dateien

| Datei | Art | Inhalt |
| --- | --- | --- |
| `app/info.js` | neu | `readBuildInfo`, `getInfo`, `formatGermanTime` |
| `app/server.js` | geändert | Pfade `/info`, `/info.json`; Link auf der Startseite; `createServer()` exportiert für Tests |
| `app/package.json` | geändert | Version `0.2.0`, Skript `npm test` (`node --test`) |
| `app/test/info.test.js` | neu | Unit-Tests für `info.js` |
| `app/test/server.test.js` | neu | HTTP-Tests gegen den Server auf zufälligem Port |
| `app/.cfignore` | neu | `test/` wird nicht nach Cloud Foundry hochgeladen |
| `deploy.sh` | neu | erzeugt `app/build-info.json`, ruft `cf push` auf (ausführbar, Argumente gehen an `cf push`) |
| `.gitignore` | geändert | `app/build-info.json` |
| `README.md`, `CLAUDE.md` | geändert | Deployment mit `./deploy.sh`, `npm test` |

## 3. Umsetzung im Detail

### `app/build-info.json`

```json
{ "commit": "a1b2c3d", "dirty": false, "deployedAt": "2026-12-13T20:45:00Z" }
```

- `commit`: `git rev-parse --short HEAD`
- `dirty`: `true`, wenn `git status --porcelain` Änderungen zeigt
- `deployedAt`: `date -u +%Y-%m-%dT%H:%M:%SZ`

### `app/info.js`

- `readBuildInfo(file)` liest die Datei. Fehlt sie, kommt `{}` zurück, ohne Log. Ist sie nicht
  lesbar oder kein gültiges JSON, wird der Fehler mit `console.error` geloggt und `{}` zurückgegeben.
- `getInfo(buildInfo)` prüft die Werte: `commit` muss ein Hex-Hash mit 7 bis 40 Zeichen sein,
  `deployedAt` ein parsebarer Zeitstempel. Ungültige Werte werden `null`. Daraus entstehen
  `commitUrl` (`<Repo>/commit/<hash>`) und `commitDirty`.
- `formatGermanTime(iso)` formatiert mit `Intl.DateTimeFormat` in `Europe/Berlin` und hängt
  `MEZ` (UTC+1) oder `MESZ` (UTC+2) an.
- Die Datei wird bei **jedem** Aufruf neu gelesen. Das kostet bei der Größe nichts und vermeidet
  veraltete Werte.

### `app/server.js`

| Pfad | Antwort |
| --- | --- |
| `/info` | HTML, Tabelle mit Anwendung, Version, Commit-Stand (Link), Deploy-Zeitpunkt; fehlende Werte „unbekannt“ |
| `/info.json` | `application/json; charset=utf-8`, Felder `name`, `version`, `commit`, `commitUrl`, `commitDirty`, `deployedAt` |
| `/health`, `/` | wie bisher, die Startseite zusätzlich mit Link „Info zur Version“ |

Alle Werte in HTML werden maskiert (`escapeHtml`). Der Pfad wird ohne Query-String ausgewertet.
Der Server startet nur bei direktem Aufruf (`require.main === module`), damit die Tests ihn
auf einem freien Port starten können.

## 4. Tests

```bash
cd app
npm test
```

14 Unit-Tests, alle grün (Stand Commit `a63a5ea`). Abdeckung:

| Test | Akzeptanzkriterium / Testfall |
| --- | --- |
| Name und Version aus `package.json` | AK1 |
| Commit-Stand mit GitHub-Link | AK2 |
| MEZ und MESZ | AK3 |
| neue `build-info.json` ergibt neuen Stand | AK4 |
| fehlende, beschädigte, ungültige `build-info.json` | AK5, T5 |
| `/info.json` mit allen Feldern | T6 |
| Link auf der Startseite | T7 |

Manuelle Tests T1 bis T4 nach dem Deployment: Testfall in Cloud ALM.

## 5. Deployment

```bash
cf login -a https://api.cf.eu22.hana.ondemand.com --sso
./deploy.sh
```

Prüfung: `https://synachain-hello-dev.cfapps.eu22.hana.ondemand.com/info.json`. `commit` muss dem
gemergten Stand auf `main` entsprechen, `commitDirty` muss `false` sein.

## 6. Hinweise und Grenzen

- Wer weiter direkt `cf push` aufruft, deployt ohne `build-info.json`; die Info-Seite zeigt dann
  „unbekannt“. Das ist gewollt (AK5), aber für den Nachweis in Schritt 8 nicht ausreichend.
- `deploy.sh` braucht `git` und `bash`, also BAS oder eine Linux-/Git-Bash-Umgebung.
- Die Versionsnummer wird von Hand in `app/package.json` gepflegt.
- `/info` und `/info.json` sind öffentlich. Sie enthalten keine vertraulichen Daten; der
  Commit-Link führt in ein privates Repository und ist nur mit Zugriff nutzbar.
