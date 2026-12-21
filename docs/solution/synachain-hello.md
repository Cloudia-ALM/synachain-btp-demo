# Lösungsdokumentation: synachain-hello

**Bibliothekselement:** 15-1 synachain-hello (Anwendung, Benutzerdefinierte Erweiterung)
**Zugeordnet:** 15-2 synachain-hello - Node.js (Entwicklung)
**Version:** v4 · **Stand:** Feature 6-6 (Anwendungsversion 0.4.0), 21.12.2026
**Repository:** https://github.com/Cloudia-ALM/synachain-btp-demo

Diese Datei beschreibt den Ist-Zustand der Anwendung. Sie wird mit jedem Feature fortgeschrieben.
Änderungen nur per Pull Request.

## 1. Zweck

`synachain-hello` ist eine minimale Demo-Anwendung auf SAP BTP (Cloud Foundry). Sie dient als
Ziel für den SynaChain-Prozess: An ihr wird die Kette vom Requirement bis zum Deployment erprobt.
Später soll sie aus SAP Cloud ALM aufgerufen werden.

Fachliche Funktionen hat die Anwendung im aktuellen Stand noch nicht. Die Info-Seite dient als
Nachweis, welcher Code-Stand deployt ist; die Seite „Änderungen je Version“ zeigt, welches
Feature und welches Requirement in welcher Version ausgeliefert wurde.

## 2. Funktionen

| Pfad | Methode | Antwort | Zweck |
| --- | --- | --- | --- |
| `/health` | beliebig | `200`, JSON `{"status":"UP"}` | Health-Check für Cloud Foundry |
| `/info` | beliebig | `200`, HTML-Seite | Info-Seite: Anwendung, Version, Commit-Stand, Deploy-Zeitpunkt |
| `/info.json` | beliebig | `200`, JSON | dieselben Angaben maschinenlesbar |
| `/changes` | beliebig | `200`, HTML-Seite | Änderungen je Version: Feature, Requirement, Änderung, Pull Request |
| alle anderen Pfade | beliebig | `200`, HTML-Seite | Begrüßungsseite |

Die Begrüßungsseite zeigt:

- Überschrift „Hallo aus der SAP BTP!“
- Hinweis, dass die Seite als Node.js-App in Cloud Foundry läuft
- Laufzeitinformationen: App-Name, Space und Org aus `VCAP_APPLICATION`;
  lokal stattdessen „Lokal gestartet (nicht auf Cloud Foundry)“
- Serverzeit im ISO-Format (UTC)
- Links „Info zur Version“ auf `/info` und „Änderungen je Version“ auf `/changes`
- Versionszeile „Version <x.y.z> · Commit <Kurz-Hash>“ (ohne Link, ggf. „(mit lokalen Änderungen)“,
  fehlende Angaben „unbekannt“); gleiche Quelle wie `/info`

Die Info-Seite zeigt:

- Anwendung und Version aus `app/package.json`
- Commit-Stand als Kurz-Hash mit Link auf den Commit in GitHub, ggf. mit Zusatz
  „(mit lokalen Änderungen)“
- Deploy-Zeitpunkt in deutscher Zeit (MEZ/MESZ) und in UTC
- „unbekannt“, wenn eine Angabe fehlt (z. B. lokaler Start oder Deployment ohne `deploy.sh`)

`/info.json` liefert `name`, `version`, `commit`, `commitUrl`, `commitDirty`, `deployedAt`
(fehlende Angaben `null`).

Die Seite „Änderungen je Version“ (`/changes`) zeigt:

- je Version eine Zeile mit Datum, Feature-ID, Requirement-ID, kurzer Beschreibung und Link auf
  den Pull Request in GitHub, die neueste Version oben
- die laufende Version (aus `app/package.json`) hervorgehoben und mit „(läuft)“ markiert
- „–“ für fehlende Bezüge; Hinweise, wenn die Liste fehlt oder die laufende Version keinen Eintrag hat

Quelle ist `app/changelog.json` im Repository. Jeder Feature-PR, der die Version erhöht,
ergänzt dort einen Eintrag; ein Unit-Test prüft das.

Es gibt keine Anmeldung, keine Datenhaltung und keine Aufrufe anderer Systeme.

## 3. Technischer Aufbau

| | |
| --- | --- |
| Laufzeit | Node.js ab Version 20 |
| Abhängigkeiten | keine npm-Pakete, nur eingebaute Module (`http`, `fs`, `path`, `Intl`) |
| Code | `app/server.js` (HTTP-Server und Seiten), `app/info.js` (Versions- und Deploy-Angaben), `app/changes.js` (Änderungsliste lesen und sortieren), `app/package.json` (Version, Skripte `start` und `test`) |
| Tests | `app/test/` mit `node --test` (`npm test`) |
| Port | Umgebungsvariable `PORT` (von Cloud Foundry gesetzt), lokal `8080` |
| Konfiguration | liest `PORT`, `VCAP_APPLICATION` und die Datei `app/build-info.json` (von `deploy.sh` erzeugt, nicht im Repository) |
| Daten | `app/changelog.json`: Änderungen je Version, gepflegt im Repository |

## 4. Betrieb

| | |
| --- | --- |
| App-URL | https://synachain-hello-dev.cfapps.eu22.hana.ondemand.com |
| Health-Check | `/health` (Typ `http` in `manifest.yml`) |
| Cloud Foundry | API `https://api.cf.eu22.hana.ondemand.com`, Org `Synaworks GmbH_synachain-dev`, Space `dev` |
| Ressourcen | 1 Instanz, 128 MB Speicher, 256 MB Disk |
| Buildpack | `nodejs_buildpack` |

Deployment mit `./deploy.sh` im Projektordner, aktuell aus dem BAS Dev Space `synachain_demo`.
Das Skript schreibt Commit-Stand und Deploy-Zeitpunkt nach `app/build-info.json` und ruft dann
`cf push` auf. Prüfung danach über `/info.json`. Details: `docs/02-deployment.md`,
`docs/tech/6-4-info-seite.md`, `docs/tech/6-5-versionszeile.md`, `docs/tech/6-6-aenderungen-je-version.md`.

Lokal starten: `cd app && npm start`, danach http://localhost:8080.

## 5. Beziehungen in der Bibliothek

| Element | Typ | Beziehung |
| --- | --- | --- |
| 15-2 synachain-hello - Node.js | Entwicklung | Code, Laufzeit und Deployment der Anwendung |

## 6. Bekannte Einschränkungen und offene Punkte

- Fehlerbehandlung fehlt: Ist `VCAP_APPLICATION` kein gültiges JSON, startet die App nicht.
- Ein direktes `cf push` statt `./deploy.sh` deployt ohne Commit-Stand und Zeitpunkt; die
  Info-Seite zeigt dann „unbekannt“.
- Der Stack `cflinuxfs4` läuft aus; ab 15.02.2027 ist `cflinuxfs5` Standard.
  Vorher in `manifest.yml` umstellen und testen.
- Deployment noch nicht über den SAP Cloud Transport Management Service; Cloud ALM verfolgt es
  daher nicht nativ.

## 7. Änderungshistorie

| Version | Datum | Commit | Änderung | Feature |
| --- | --- | --- | --- | --- |
| v1 | 10.12.2026 | `7dcf1e9` | Erstdokumentation des Ist-Zustands | – |
| v2 | 13.12.2026 | `a63a5ea` | Info-Seite `/info` und `/info.json`, `deploy.sh`, Unit-Tests, Version 0.2.0 | 6-4 (Requirement 3-660) |
| v3 | 14.12.2026 | `27c0911` | Versionszeile auf der Startseite, Version 0.3.0 | 6-5 (Requirement 3-667) |
| v4 | 21.12.2026 | wird nach dem Merge ergänzt | Seite „Änderungen je Version“ `/changes` mit `app/changelog.json`, Version 0.4.0 | 6-6 (Requirement 3-668) |
