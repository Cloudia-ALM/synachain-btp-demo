# Funktionale Spezifikation: Version und Commit-Stand auf der Startseite

**Requirement:** 3-667 – Version und Commit-Stand auf der Startseite
**Anwendung:** synachain-hello (Bibliothekselement 15-1)
**Version:** 1.0 · **Status:** Freigegeben
**Freigabe durch:** Thomas Frömmel, 14.12.2026

## 1. Ziel

Die Startseite zeigt unten, welche Version aus welchem Commit läuft. Damit ist ein Deployment
ohne Klick auf die Info-Seite erkennbar.

## 2. Funktionsbeschreibung

1. Der Nutzer öffnet die Startseite.
2. Unter den bisherigen Angaben steht eine Zeile mit Version und Commit-Stand.
3. Für Details (Deploy-Zeitpunkt, Link zu GitHub) führt der bestehende Link „Info zur Version“
   weiterhin auf `/info`.

## 3. Oberfläche und Interaktion

### Startseite `/`

Unverändert bis auf eine neue Zeile ganz unten, in der grauen Schrift der Laufzeitangaben
(`p.meta`):

| Fall | Anzeige |
| --- | --- |
| Deployt mit `deploy.sh` | `Version 0.3.0 · Commit a1b2c3d` |
| Mit lokalen Änderungen deployt | `Version 0.3.0 · Commit a1b2c3d (mit lokalen Änderungen)` |
| Ohne Build-Info (lokal, direktes `cf push`) | `Version 0.3.0 · Commit unbekannt` |

Der Kurz-Hash ist reiner Text, kein Link (der Link bleibt auf `/info`).

`/info`, `/info.json` und `/health` bleiben unverändert.

## 4. Daten und Schnittstellen

Gleiche Quelle wie die Info-Seite: `getInfo()` aus `app/info.js` (Version aus `package.json`,
Commit aus `app/build-info.json`). Keine neuen Daten, keine Änderung an `deploy.sh`.
Die Version in `app/package.json` wird auf `0.3.0` gesetzt.

## 5. Fehlerfälle und Sonderfälle

| Situation | Erwartetes Verhalten |
| --- | --- |
| `build-info.json` fehlt oder ist beschädigt | „Commit unbekannt“, Startseite lädt normal (Status `200`) |
| Version nicht ermittelbar | „Version unbekannt“ |

## 6. Abdeckung der Akzeptanzkriterien

| Akzeptanzkriterium (aus Requirement) | Abgedeckt in Abschnitt |
| --- | --- |
| AK1: Zeile „Version 0.3.0 · Commit <Kurz-Hash>“ auf der Startseite | 3, 4 |
| AK2: gleiche Werte wie auf `/info` | 4 (gleiche Quelle `getInfo()`) |
| AK3: „Commit unbekannt“, Seite funktioniert weiter | 5 |

## 7. Testansatz

| Test | Prüft | Art |
| --- | --- | --- |
| T1: Nach Deployment Startseite öffnen: Zeile mit Version 0.3.0 und Commit von `main` | AK1 | manuell, Testfall in Cloud ALM |
| T2: Werte der Zeile mit `/info` vergleichen | AK2 | manuell, Testfall in Cloud ALM |
| T3: Startseite ohne `build-info.json`: „Commit unbekannt“, Status `200` | AK3 | automatisiert (Unit-Test) |
| T4: Startseite mit Build-Info zeigt Version und Kurz-Hash | AK1 | automatisiert (Unit-Test) |

## 8. Nicht im Umfang

- Deploy-Zeitpunkt auf der Startseite
- Link vom Kurz-Hash nach GitHub
- Änderungen an `/info`, `/info.json`, `/health` und `deploy.sh`
