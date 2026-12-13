# Lösungsdokumentation: synachain-hello

**Bibliothekselement:** 15-1 synachain-hello (Anwendung, Benutzerdefinierte Erweiterung)
**Zugeordnet:** 15-2 synachain-hello - Node.js (Entwicklung)
**Version:** v1 · **Stand:** Commit `7dcf1e9`, 10.12.2026
**Repository:** https://github.com/Cloudia-ALM/synachain-btp-demo

Diese Datei beschreibt den Ist-Zustand der Anwendung. Sie wird mit jedem Feature fortgeschrieben.
Änderungen nur per Pull Request.

## 1. Zweck

`synachain-hello` ist eine minimale Demo-Anwendung auf SAP BTP (Cloud Foundry). Sie dient als
Ziel für den SynaChain-Prozess: An ihr wird die Kette vom Requirement bis zum Deployment erprobt.
Später soll sie aus SAP Cloud ALM aufgerufen werden.

Fachliche Funktionen hat die Anwendung im aktuellen Stand noch nicht.

## 2. Funktionen

| Pfad | Methode | Antwort | Zweck |
| --- | --- | --- | --- |
| `/health` | beliebig | `200`, JSON `{"status":"UP"}` | Health-Check für Cloud Foundry |
| alle anderen Pfade | beliebig | `200`, HTML-Seite | Begrüßungsseite |

Die Begrüßungsseite zeigt:

- Überschrift „Hallo aus der SAP BTP!“
- Hinweis, dass die Seite als Node.js-App in Cloud Foundry läuft
- Laufzeitinformationen: App-Name, Space und Org aus `VCAP_APPLICATION`;
  lokal stattdessen „Lokal gestartet (nicht auf Cloud Foundry)“
- Serverzeit im ISO-Format (UTC)

Es gibt keine Anmeldung, keine Datenhaltung und keine Aufrufe anderer Systeme.

## 3. Technischer Aufbau

| | |
| --- | --- |
| Laufzeit | Node.js ab Version 20 |
| Abhängigkeiten | keine npm-Pakete, nur das eingebaute Modul `http` |
| Code | `app/server.js` (HTTP-Server), `app/package.json` (Startskript `node server.js`) |
| Port | Umgebungsvariable `PORT` (von Cloud Foundry gesetzt), lokal `8080` |
| Konfiguration | keine eigene; liest nur `PORT` und `VCAP_APPLICATION` |

## 4. Betrieb

| | |
| --- | --- |
| App-URL | https://synachain-hello-dev.cfapps.eu22.hana.ondemand.com |
| Health-Check | `/health` (Typ `http` in `manifest.yml`) |
| Cloud Foundry | API `https://api.cf.eu22.hana.ondemand.com`, Org `Synaworks GmbH_synachain-dev`, Space `dev` |
| Ressourcen | 1 Instanz, 128 MB Speicher, 256 MB Disk |
| Buildpack | `nodejs_buildpack` |

Deployment mit `cf push` im Projektordner, aktuell aus dem BAS Dev Space `synachain_demo`.
Details: `docs/02-deployment.md`.

Lokal starten: `cd app && npm start`, danach http://localhost:8080.

## 5. Beziehungen in der Bibliothek

| Element | Typ | Beziehung |
| --- | --- | --- |
| 15-2 synachain-hello - Node.js | Entwicklung | Code, Laufzeit und Deployment der Anwendung |

## 6. Bekannte Einschränkungen und offene Punkte

- Fehlerbehandlung fehlt: Ist `VCAP_APPLICATION` kein gültiges JSON, startet die App nicht.
- Keine automatisierten Tests.
- Der Stack `cflinuxfs4` läuft aus; ab 15.02.2027 ist `cflinuxfs5` Standard.
  Vorher in `manifest.yml` umstellen und testen.
- Deployment noch nicht über den SAP Cloud Transport Management Service; Cloud ALM verfolgt es
  daher nicht nativ.

## 7. Änderungshistorie

| Version | Datum | Commit | Änderung | Feature |
| --- | --- | --- | --- | --- |
| v1 | 10.12.2026 | `7dcf1e9` | Erstdokumentation des Ist-Zustands | – |
