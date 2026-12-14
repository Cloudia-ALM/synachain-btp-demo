# Lösungsdokumentation: synachain-hello

**Bibliothekselement:** 15-1 synachain-hello (Anwendung, Benutzerdefinierte Erweiterung)
**Zugeordnet:** 15-2 synachain-hello - Node.js (Entwicklung)
**Version:** v3 · **Stand:** Feature 6-5 (Anwendungsversion 0.3.0), 14.12.2026
**Repository:** https://github.com/Cloudia-ALM/synachain-btp-demo

Diese Datei beschreibt den Ist-Zustand der Anwendung. Sie wird mit jedem Feature fortgeschrieben.
Änderungen nur per Pull Request.

## 1. Zweck

`synachain-hello` ist eine minimale Demo-Anwendung auf SAP BTP (Cloud Foundry). Sie dient als
Ziel für den SynaChain-Prozess: An ihr wird die Kette vom Requirement bis zum Deployment erprobt.
Später soll sie aus SAP Cloud ALM aufgerufen werden.

Fachliche Funktionen hat die Anwendung im aktuellen Stand noch nicht. Die Info-Seite dient als
Nachweis, welcher Code-Stand deployt ist.

## 2. Funktionen

| Pfad | Methode | Antwort | Zweck |
| --- | --- | --- | --- |
| `/health` | beliebig | `200`, JSON `{"status":"UP"}` | Health-Check für Cloud Foundry |
| `/info` | beliebig | `200`, HTML-Seite | Info-Seite: Anwendung, Version, Commit-Stand, Deploy-Zeitpunkt |
| `/info.json` | beliebig | `200`, JSON | dieselben Angaben maschinenlesbar |
| alle anderen Pfade | beliebig | `200`, HTML-Seite | Begrüßungsseite |

Die Begrüßungsseite zeigt:

- Überschrift „Hallo aus der SAP BTP!“
- Hinweis, dass die Seite als Node.js-App in Cloud Foundry läuft
- Laufzeitinformationen: App-Name, Space und Org aus `VCAP_APPLICATION`;
  lokal stattdessen „Lokal gestartet (nicht auf Cloud Foundry)“
- Serverzeit im ISO-Format (UTC)
- Link „Info zur Version“ auf `/info`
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

Es gibt keine Anmeldung, keine Datenhaltung und keine Aufrufe anderer Systeme.

## 3. Technischer Aufbau

| | |
| --- | --- |
| Laufzeit | Node.js ab Version 20 |
| Abhängigkeiten | keine npm-Pakete, nur eingebaute Module (`http`, `fs`, `path`, `Intl`) |
| Code | `app/server.js` (HTTP-Server), `app/info.js` (Versions- und Deploy-Angaben), `app/package.json` (Version, Skripte `start` und `test`) |
| Tests | `app/test/` mit `node --test` (`npm test`) |
| Port | Umgebungsvariable `PORT` (von Cloud Foundry gesetzt), lokal `8080` |
| Konfiguration | liest `PORT`, `VCAP_APPLICATION` und die Datei `app/build-info.json` (von `deploy.sh` erzeugt, nicht im Repository) |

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
`docs/tech/6-4-info-seite.md`, `docs/tech/6-5-versionszeile.md`.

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
| v3 | 14.12.2026 | wird nach dem Merge ergänzt | Versionszeile auf der Startseite, Version 0.3.0 | 6-5 (Requirement 3-667) |
