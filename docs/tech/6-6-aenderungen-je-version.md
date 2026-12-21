# Technische Dokumentation: Seite „Änderungen je Version“

**Feature:** 6-6 · **Requirement:** 3-668 · **Spezifikation:** `docs/specs/3-668-aenderungen-je-version.md` (Cloud ALM 7-21)
**Anwendung:** synachain-hello (15-1) · **Entwicklung:** synachain-hello - Node.js (15-2)
**Pull Request:** https://github.com/Cloudia-ALM/synachain-btp-demo/pull/5
**Version der Anwendung:** 0.4.0

## 1. Überblick

Die neue Seite `/changes` zeigt je Version Datum, Feature, Requirement, Änderung und Pull Request.
Die Einträge stehen in `app/changelog.json` im Repository und werden mit jedem Feature-PR ergänzt.
Die laufende Version kommt wie auf `/info` aus `getInfo()` (`app/package.json`) und ist hervorgehoben.

## 2. Geänderte und neue Dateien

| Datei | Art | Inhalt |
| --- | --- | --- |
| `app/changelog.json` | neu | Einträge 0.1.0 bis 0.4.0 |
| `app/changes.js` | neu | `readChangelog()`, `compareVersions()`, `sortNewestFirst()`, `formatDate()` |
| `app/server.js` | geändert | neue Funktion `changesPage(entries, runningVersion)`, Route `/changes`, Link auf der Startseite, CSS-Klasse `tr.current` |
| `app/package.json` | geändert | Version `0.4.0` |
| `app/test/changes.test.js` | neu | Tests der Seite und der Datei |
| `app/test/home.test.js` | geändert | erwartet die Version aus `package.json` statt fest `0.3.0` |
| `CLAUDE.md` | geändert | Regel „Versionen und Änderungsliste“ |
| `docs/specs/3-668-aenderungen-je-version.md` | neu | funktionale Spezifikation |
| `docs/tests/3-668-testfall-aenderungen-je-version.json` (+ `.xlsx`) | neu | Testfall für Cloud ALM |
| `docs/solution/synachain-hello.md` | geändert | Lösungsdoku v4 |

## 3. Umsetzung im Detail

**Datenformat** `app/changelog.json`: eine Liste von Objekten mit `version` (Pflicht), `date`
(`JJJJ-MM-TT`), `feature`, `requirement`, `title`, `pullRequest` (Zahl). Fehlende Bezüge sind `null`.
Die Datei liegt in `app/`, weil `manifest.yml` nur diesen Ordner ausliefert (`path: app`).

**Lesen:** `readChangelog()` liest die Datei bei jedem Aufruf von `/changes`. Fehlt sie, ist sie
kein gültiges JSON oder keine Liste, ist das Ergebnis `null` und der Fehler wird geloggt.
Einträge ohne `version` werden übersprungen.

**Sortieren:** `compareVersions()` vergleicht Teil für Teil numerisch, damit 0.10.0 vor 0.9.0 steht.
Die Reihenfolge in der Datei spielt keine Rolle.

**Anzeige:** `changesPage()` baut die Tabelle. Die Zeile mit `version` gleich der laufenden
Version bekommt `class="current"` und den Zusatz „(läuft)“. Der PR-Link wird aus `REPO_URL`
(`app/info.js`) gebildet. Alle Texte werden mit `escapeHtml` maskiert, fehlende Werte als „–“
angezeigt. Ohne Liste erscheint „Keine Änderungsliste vorhanden.“, ohne Eintrag für die laufende
Version ein Hinweis unter der Tabelle.

## 4. Tests

```bash
cd app
npm test
```

31 Unit-Tests, alle grün. Neu:

| Test | Akzeptanzkriterium / Testfall |
| --- | --- |
| Sortierung absteigend, auch 0.10.0 vor 0.2.0 | AK1, T4 |
| laufende Version hervorgehoben, genau eine Zeile | AK2, T4 |
| Zeile mit Datum, Feature, Requirement, Änderung und PR-Link | AK1, T4 |
| „–“ bei fehlenden Bezügen | Abschnitt 5 der Spezifikation |
| Hinweis, wenn die laufende Version keinen Eintrag hat | Abschnitt 5 der Spezifikation |
| Maskierung von Texten | Sicherheit |
| Eintrag für die Version aus `package.json` vorhanden | AK2, AK4, T5 |
| keine doppelten Versionen | T5 |
| fehlende oder beschädigte Datei | Abschnitt 5, T6 |
| `/changes` liefert `200`, neueste Version oben | AK1, T6 |
| Startseite verlinkt auf `/changes` | AK3 |

Manuelle Tests T1 bis T3 nach dem Deployment: Testfall in Cloud ALM.

## 5. Deployment

Wie bei den Features 6-4 und 6-5: in BAS `git pull`, `git log --oneline -1` prüfen, `cf target`
prüfen, dann `./deploy.sh`. Prüfung über `/info.json` und `/changes`.

## 6. Hinweise und Grenzen

- Das Datum eines Eintrags ist der geplante Deploy-Tag und wird nicht automatisch gesetzt.
- Die Liste ist nur so vollständig wie die Pflege in den Pull Requests; der Unit-Test erzwingt
  nur den Eintrag für die aktuelle Version.
